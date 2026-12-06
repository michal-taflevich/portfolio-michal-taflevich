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
  limitResults["chat:visitor-daily"] = pass;
  limitResults["chat:daily"] = pass;
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test("lets a request through when every limit passes", async () => {
  const { checkMinuteLimit, checkDailyLimits } = await load();
  expect(await checkMinuteLimit("1.2.3.4")).toEqual({ ok: true });
  expect(await checkDailyLimits("1.2.3.4")).toEqual({ ok: true });
});

test("blocks a visitor who sent too many messages this minute", async () => {
  limitResults["chat:visitor"] = block;
  const { checkMinuteLimit } = await load();
  expect(await checkMinuteLimit("1.2.3.4")).toEqual({ ok: false, reason: "visitor" });
});

test("blocks a visitor who used up their messages for today, without using the site's", async () => {
  limitResults["chat:visitor-daily"] = block;
  const siteDaily = vi.fn(pass);
  limitResults["chat:daily"] = siteDaily;
  const { checkDailyLimits } = await load();
  expect(await checkDailyLimits("1.2.3.4")).toEqual({ ok: false, reason: "visitor-daily" });
  expect(siteDaily).not.toHaveBeenCalled();
});

test("blocks everyone when the site's daily limit is used up", async () => {
  limitResults["chat:daily"] = block;
  const { checkDailyLimits } = await load();
  expect(await checkDailyLimits("1.2.3.4")).toEqual({ ok: false, reason: "daily" });
});

test("refuses when the database is not connected", async () => {
  vi.stubEnv("KV_REST_API_URL", "");
  const { checkMinuteLimit, checkDailyLimits } = await load();
  expect(await checkMinuteLimit("1.2.3.4")).toEqual({ ok: false, reason: "unavailable" });
  expect(await checkDailyLimits("1.2.3.4")).toEqual({ ok: false, reason: "unavailable" });
});

test.each(["chat:visitor", "chat:visitor-daily", "chat:daily"])(
  "refuses instead of letting the request through when %s is slow",
  async (prefix) => {
    limitResults[prefix] = timeout;
    const { checkMinuteLimit, checkDailyLimits } = await load();
    const result =
      prefix === "chat:visitor"
        ? await checkMinuteLimit("1.2.3.4")
        : await checkDailyLimits("1.2.3.4");
    expect(result).toEqual({ ok: false, reason: "unavailable" });
  },
);

test("refuses when the database fails", async () => {
  limitResults["chat:visitor"] = () => Promise.reject(new Error("network down"));
  limitResults["chat:daily"] = () => Promise.reject(new Error("network down"));
  const { checkMinuteLimit, checkDailyLimits } = await load();
  expect(await checkMinuteLimit("1.2.3.4")).toEqual({ ok: false, reason: "unavailable" });
  expect(await checkDailyLimits("1.2.3.4")).toEqual({ ok: false, reason: "unavailable" });
});

test("identifies the visitor by the IP address Vercel sets", async () => {
  const { getVisitorId } = await load();
  const withHeaders = (headers: Record<string, string>) =>
    getVisitorId(new Request("http://localhost", { headers }));

  expect(withHeaders({ "x-real-ip": "1.2.3.4" })).toBe("1.2.3.4");
  expect(withHeaders({ "x-forwarded-for": "5.6.7.8, 10.0.0.1" })).toBe("5.6.7.8");
  expect(withHeaders({ "x-real-ip": "2001:db8:1:2::abcd" })).toBe("2001:db8:1:2::/64");
  expect(withHeaders({})).toBe("unknown");
});

test("counts every IPv6 address of one /64 block as the same visitor", async () => {
  const { toVisitorKey } = await load();
  const key = "2001:db8:a:b::/64";
  expect(toVisitorKey("2001:db8:a:b::1")).toBe(key);
  expect(toVisitorKey("2001:0DB8:000a:000b:ffff:1:2:3")).toBe(key);
  expect(toVisitorKey("2001:db8:a:b:1234:5678:9abc:def0%eth0")).toBe(key);
  expect(toVisitorKey("2001:db8:a:c::1")).not.toBe(key);
  expect(toVisitorKey("::1")).toBe("0:0:0:0::/64");
  expect(toVisitorKey("::ffff:1.2.3.4")).toBe("1.2.3.4");
  expect(toVisitorKey("1.2.3.4")).toBe("1.2.3.4");
  expect(toVisitorKey("not:an:ip::x")).toBe("not:an:ip::x");
});
