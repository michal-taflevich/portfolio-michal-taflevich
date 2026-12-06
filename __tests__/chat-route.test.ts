// @vitest-environment node
import { afterEach, beforeEach, expect, test, vi } from "vitest";

// Fake the AI SDK, so tests never call the real model (and never cost money).
const { streamText } = vi.hoisted(() => ({ streamText: vi.fn() }));
vi.mock("ai", () => ({
  streamText,
  toUIMessageStream: vi.fn(() => new ReadableStream()),
  createUIMessageStreamResponse: vi.fn(() => new Response("streamed answer")),
}));

// Fake the rate limit, so tests never need a real Redis database.
const { checkMinuteLimit, checkDailyLimits } = vi.hoisted(() => ({
  checkMinuteLimit: vi.fn(),
  checkDailyLimits: vi.fn(),
}));
vi.mock("../lib/chat/rate-limit", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../lib/chat/rate-limit")>()),
  checkMinuteLimit,
  checkDailyLimits,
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
  checkMinuteLimit.mockResolvedValue({ ok: true });
  checkDailyLimits.mockResolvedValue({ ok: true });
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

test("returns 429 and never calls the model when a visitor sends too many messages", async () => {
  checkMinuteLimit.mockResolvedValue({ ok: false, reason: "visitor" });
  const response = await ask(question);
  expect(response.status).toBe(429);
  expect(await response.json()).toEqual({
    error: "You're sending messages too fast - try again in a minute",
  });
  expect(checkDailyLimits).not.toHaveBeenCalled();
  expect(streamText).not.toHaveBeenCalled();
});

test.each([
  ["visitor-daily", 429, "You've reached today's message limit - try again tomorrow"],
  ["daily", 503, "The chat is not available right now"],
  ["unavailable", 500, "Something went wrong, please try again"],
])("returns the right error when the daily limit answers %s", async (reason, status, error) => {
  checkDailyLimits.mockResolvedValue({ ok: false, reason });
  const response = await ask(question);
  expect(response.status).toBe(status);
  expect(await response.json()).toEqual({ error });
  expect(streamText).not.toHaveBeenCalled();
});

test("returns 500 when the per-minute limit can't be checked", async () => {
  checkMinuteLimit.mockResolvedValue({ ok: false, reason: "unavailable" });
  const response = await ask(question);
  expect(response.status).toBe(500);
  expect(streamText).not.toHaveBeenCalled();
});

test("a bad request uses a per-minute slot but never a daily one", async () => {
  const response = await ask({ messages: [] });
  expect(response.status).toBe(400);
  expect(checkMinuteLimit).toHaveBeenCalled();
  expect(checkDailyLimits).not.toHaveBeenCalled();
});

test("checks both limits for the same visitor", async () => {
  await POST(
    new Request("http://localhost/api/chat", {
      method: "POST",
      headers: { "x-real-ip": "9.9.9.9" },
      body: JSON.stringify(question),
    }),
  );
  expect(checkMinuteLimit).toHaveBeenCalledWith("9.9.9.9");
  expect(checkDailyLimits).toHaveBeenCalledWith("9.9.9.9");
});
