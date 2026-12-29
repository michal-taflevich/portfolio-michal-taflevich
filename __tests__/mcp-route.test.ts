// @vitest-environment node
import { expect, test } from "vitest";
import { POST } from "../app/api/mcp/route";
import { profile } from "../lib/chat/profile";
import { LIVE_CARDS_KEY } from "../lib/mcp/card-page";
import { profileCard, profileCardHtml, publicProfile } from "../lib/mcp/profile-card";
import { projectCards, projectCardsHtml } from "../lib/mcp/project-cards";
import { projects } from "../lib/projects";

// Sends one MCP message to the server, the way an AI app does, and returns the answer.
async function send(method: string, params: object = {}) {
  const response = await POST(
    new Request("http://localhost/api/mcp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    }),
  );
  const text = await response.text();
  // The answer is either plain JSON or a stream with the JSON on a "data:" line.
  const data = text.split("\n").find((line) => line.startsWith("data: {"));
  return JSON.parse(data ? data.slice("data: ".length) : text);
}

const TOOLS = ["list_projects", "get_profile"];

test("offers only read-only tools without input", async () => {
  const { result } = await send("tools/list");

  expect(result.tools.map((tool: { name: string }) => tool.name)).toEqual(TOOLS);
  for (const tool of result.tools) {
    expect(tool).toMatchObject({
      inputSchema: { type: "object", additionalProperties: false },
      annotations: { readOnlyHint: true },
    });
  }
});

test("list_projects returns the projects shown on the site", async () => {
  const { result } = await send("tools/call", { name: "list_projects", arguments: {} });

  expect(result.isError).toBeFalsy();
  expect(JSON.parse(result.content[0].text)).toEqual(projects);
});

test("get_profile returns only its own fields", async () => {
  const { result } = await send("tools/call", { name: "get_profile", arguments: {} });

  expect(result.isError).toBeFalsy();
  // Every field by name, so a field added to the profile later can't slip out.
  expect(JSON.parse(result.content[0].text)).toEqual({
    name: profile.name,
    title: profile.title,
    location: profile.location,
    about: profile.about,
    languages: profile.languages,
    strengths: profile.strengths,
    interests: profile.interests,
    lookingFor: profile.lookingFor,
  });
});

test.each([
  ["list_projects", projectCardsHtml(projects)],
  ["get_profile", profileCardHtml(publicProfile)],
])("%s comes with a page that the AI app can show", async (name, html) => {
  const { result: list } = await send("tools/list");
  const tool = list.tools.find((tool: { name: string }) => tool.name === name);
  const uri = tool._meta.ui.resourceUri;
  expect(uri).toMatch(/^ui:\/\//);

  const { result } = await send("resources/read", { uri });
  expect(result.contents).toHaveLength(1);
  expect(result.contents[0]).toMatchObject({
    uri,
    mimeType: "text/html;profile=mcp-app",
    text: html,
  });
});

test.each([
  ["list_projects", projectCards(projects)],
  ["get_profile", profileCard(publicProfile)],
])("%s sends up-to-date cards and asks the model not to repeat them", async (name, cards) => {
  const { result } = await send("tools/call", { name, arguments: {} });

  expect(result._meta[LIVE_CARDS_KEY]).toBe(cards);
  expect(result.content[1].text).toContain("Don't repeat it");
});

test("an unknown page gets an error", async () => {
  const answer = await send("resources/read", { uri: "ui://portfolio/secrets.html" });

  expect(answer.error).toBeTruthy();
});

test.each(TOOLS)(
  "%s: an unexpected argument gets an error that says how to fix it",
  async (name) => {
    const answer = await send("tools/call", {
      name,
      arguments: { tech: "React" },
    });

    expect(answer.error ?? answer.result.isError).toBeTruthy();
    expect(JSON.stringify(answer)).toContain(`${name} takes no arguments`);
  },
);

test("an unknown tool gets an error", async () => {
  const answer = await send("tools/call", { name: "delete_projects", arguments: {} });

  expect(answer.error ?? answer.result.isError).toBeTruthy();
});

test("refuses to open a subscription stream", async () => {
  const response = await POST(
    new Request("http://localhost/api/mcp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "MCP-Protocol-Version": "2026-07-28",
        "Mcp-Method": "subscriptions/listen",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "subscriptions/listen",
        params: {
          notifications: { toolsListChanged: true },
          _meta: {
            "io.modelcontextprotocol/protocolVersion": "2026-07-28",
            "io.modelcontextprotocol/clientInfo": { name: "test", version: "1.0.0" },
            "io.modelcontextprotocol/clientCapabilities": {},
          },
        },
      }),
    }),
  );

  // An accepted subscription answers with an open event stream instead.
  expect(response.headers.get("content-type")).toContain("application/json");
  expect((await response.json()).error.message).toMatch(/subscription/i);
});
