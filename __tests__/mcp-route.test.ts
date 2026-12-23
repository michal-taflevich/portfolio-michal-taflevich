// @vitest-environment node
import { expect, test } from "vitest";
import { POST } from "../app/api/mcp/route";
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

test("offers one read-only tool, list_projects", async () => {
  const { result } = await send("tools/list");

  expect(result.tools).toHaveLength(1);
  expect(result.tools[0]).toMatchObject({
    name: "list_projects",
    inputSchema: { type: "object", additionalProperties: false },
    annotations: { readOnlyHint: true },
  });
});

test("list_projects returns the projects shown on the site", async () => {
  const { result } = await send("tools/call", { name: "list_projects", arguments: {} });

  expect(result.isError).toBeFalsy();
  expect(JSON.parse(result.content[0].text)).toEqual(projects);
});

test("an unexpected argument gets an error that says how to fix it", async () => {
  const answer = await send("tools/call", {
    name: "list_projects",
    arguments: { tech: "React" },
  });

  expect(answer.error ?? answer.result.isError).toBeTruthy();
  expect(JSON.stringify(answer)).toContain("takes no arguments");
});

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
