// @vitest-environment node
import { afterEach, beforeEach, expect, test, vi } from "vitest";

// Fake Upstash: each limiter's answer is set per test, and no real database is used.
const { limitResults } = vi.hoisted(() => ({
  limitResults: {} as Record<string, () => Promise<unknown>>,
}));
vi.mock("@upstash/redis", () => ({ Redis: class {} }));
vi.mock("@upstash/ratelimit", () => {
  class Ratelimit {
    static slidingWindow = vi.fn();
    static fixedWindow = vi.fn();
    prefix: string;
    constructor(config: { prefix: string }) {
      this.prefix = config.prefix;
    }
    limit = () => limitResults[this.prefix]();
  }
  return { Ratelimit };
});

const pass = () => Promise.resolve({ success: true });
const block = () => Promise.resolve({ success: false });
const timeout = () => Promise.resolve({ success: true, reason: "timeout" });

async function load() {
  vi.resetModules();
  return import("../lib/chat/rate-limit");
}

beforeEach(() => {
  vi.stubEnv("KV_REST_API_URL", "https://example.upstash.io");
  vi.stubEnv("KV_REST_API_TOKEN", "test-token");
  vi.spyOn(console, "error").mockImplementation(() => {});
  limitResults["chat:visitor"] = pass;
  limitResults["chat:daily"] = pass;
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test("lets a request through when both limits pass", async () => {
  const { checkRateLimit } = await load();
  expect(await checkRateLimit("1.2.3.4")).toEqual({ ok: true });
});

test("blocks a visitor who sent too many messages", async () => {
  limitResults["chat:visitor"] = block;
  const { checkRateLimit } = await load();
  expect(await checkRateLimit("1.2.3.4")).toEqual({ ok: false, reason: "visitor" });
});

test("blocks everyone when the daily limit is used up", async () => {
  limitResults["chat:daily"] = block;
  const { checkRateLimit } = await load();
  expect(await checkRateLimit("1.2.3.4")).toEqual({ ok: false, reason: "daily" });
});

test("refuses when the database is not connected", async () => {
  vi.stubEnv("KV_REST_API_URL", "");
  const { checkRateLimit } = await load();
  expect(await checkRateLimit("1.2.3.4")).toEqual({ ok: false, reason: "unavailable" });
});

test("refuses instead of letting the request through when the database is slow", async () => {
  limitResults["chat:visitor"] = timeout;
  const { checkRateLimit } = await load();
  expect(await checkRateLimit("1.2.3.4")).toEqual({ ok: false, reason: "unavailable" });
});

test("refuses when the database fails", async () => {
  limitResults["chat:visitor"] = () => Promise.reject(new Error("network down"));
  const { checkRateLimit } = await load();
  expect(await checkRateLimit("1.2.3.4")).toEqual({ ok: false, reason: "unavailable" });
});

test("identifies the visitor by the IP address Vercel sets", async () => {
  const { getVisitorId } = await load();
  const withHeaders = (headers: Record<string, string>) =>
    getVisitorId(new Request("http://localhost", { headers }));

  expect(withHeaders({ "x-real-ip": "1.2.3.4" })).toBe("1.2.3.4");
  expect(withHeaders({ "x-forwarded-for": "5.6.7.8, 10.0.0.1" })).toBe("5.6.7.8");
  expect(withHeaders({})).toBe("unknown");
});
