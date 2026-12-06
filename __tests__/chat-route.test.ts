// @vitest-environment node
import { afterEach, beforeEach, expect, test, vi } from "vitest";

// Fake the AI SDK, so tests never call the real model (and never cost money).
const { streamText } = vi.hoisted(() => ({ streamText: vi.fn() }));
vi.mock("ai", () => ({
  streamText,
  toUIMessageStream: vi.fn(() => new ReadableStream()),
  createUIMessageStreamResponse: vi.fn(() => new Response("streamed answer")),
}));

import { POST } from "../app/api/chat/route";
import { CHAT_MODEL, MAX_OUTPUT_TOKENS, MAX_REQUEST_LENGTH } from "../lib/chat/config";
import { systemPrompt } from "../lib/chat/system-prompt";

const ask = (body: unknown) =>
  POST(
    new Request("http://localhost/api/chat", {
      method: "POST",
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

const question = { messages: [{ role: "user", parts: [{ type: "text", text: "Hi" }] }] };

beforeEach(() => {
  vi.stubEnv("CHAT_ENABLED", "true");
  streamText.mockReturnValue({ stream: new ReadableStream() });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

test("returns 503 and never calls the model when the chat is off", async () => {
  vi.stubEnv("CHAT_ENABLED", "");
  const response = await ask(question);
  expect(response.status).toBe(503);
  expect(streamText).not.toHaveBeenCalled();
});

test("returns 400 for a body that is not JSON", async () => {
  const response = await ask("not json");
  expect(response.status).toBe(400);
  expect(streamText).not.toHaveBeenCalled();
});

test("returns 400 for a body that is too large, before reading it as JSON", async () => {
  const huge = {
    role: "assistant",
    parts: [{ type: "text", text: "a".repeat(MAX_REQUEST_LENGTH) }],
  };
  const response = await ask({ messages: [huge, ...question.messages] });
  expect(response.status).toBe(400);
  expect(streamText).not.toHaveBeenCalled();
});

test("returns 400 for bad input", async () => {
  const response = await ask({ messages: [] });
  expect(response.status).toBe(400);
  expect(streamText).not.toHaveBeenCalled();
});

test("calls the cheap model with the system prompt and an answer limit", async () => {
  const response = await ask(question);
  expect(response.status).toBe(200);
  expect(streamText).toHaveBeenCalledWith(
    expect.objectContaining({
      model: CHAT_MODEL,
      instructions: systemPrompt,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      messages: [{ role: "user", content: "Hi" }],
    }),
  );
});

test("returns a short 500 error without details when the model call fails", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  streamText.mockImplementation(() => {
    throw new Error("secret internal details");
  });
  const response = await ask(question);
  expect(response.status).toBe(500);
  expect(await response.text()).not.toContain("secret internal details");
});
