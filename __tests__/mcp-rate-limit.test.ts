// @vitest-environment node
import { afterEach, beforeEach, expect, test, vi } from "vitest";

// Fake the rate limit library, so tests never need a real Redis database.
const { limit } = vi.hoisted(() => ({ limit: vi.fn() }));
vi.mock("@upstash/ratelimit", () => ({
  Ratelimit: class {
    static slidingWindow = vi.fn();
    limit = limit;
  },
}));
vi.mock("@upstash/redis", () => ({ Redis: class {} }));

import { POST } from "../app/api/mcp/route";

const listTools = () =>
  POST(
    new Request("http://localhost/api/mcp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "x-real-ip": "1.2.3.4",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    }),
  );

beforeEach(() => {
  vi.stubEnv("KV_REST_API_URL", "https://redis.test");
  vi.stubEnv("KV_REST_API_TOKEN", "test");
  limit.mockResolvedValue({ success: true });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  limit.mockReset();
});

test("answers a caller who is under the limit, counted by address", async () => {
  expect((await listTools()).status).toBe(200);
  expect(limit).toHaveBeenCalledWith("1.2.3.4");
});

test("refuses a caller who sent too many requests", async () => {
  limit.mockResolvedValue({ success: false });

  const response = await listTools();

  expect(response.status).toBe(429);
  expect(response.headers.get("Retry-After")).toBe("60");
  expect((await response.json()).error.message).toContain("Too many requests");
});

test("still answers when Redis is down, and logs the error", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  limit.mockRejectedValue(new Error("Redis is down"));

  expect((await listTools()).status).toBe(200);
  expect(log).toHaveBeenCalled();
});

test("works without a database, as on a local computer", async () => {
  vi.stubEnv("KV_REST_API_URL", "");

  expect((await listTools()).status).toBe(200);
  expect(limit).not.toHaveBeenCalled();
});
