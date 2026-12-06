import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import {
  MESSAGES_PER_DAY,
  MESSAGES_PER_VISITOR_PER_DAY,
  MESSAGES_PER_VISITOR_PER_MINUTE,
} from "./config";

// The request counts live in Upstash Redis, not in the server's memory: on Vercel each server
// instance has its own memory and loses it often, so an in-memory counter barely limits anything.
// The URL and token are added to the project by Vercel when the database is connected.
//
// There are two checks:
// 1. checkMinuteLimit, before the message is read: stops a flood of requests as early as possible.
// 2. checkDailyLimits, only after the message passed validation, so a broken request never uses
//    up a daily slot. It checks this visitor's daily limit first, then the whole site's, so one
//    visitor can use at most MESSAGES_PER_VISITOR_PER_DAY of the site's messages.

export type RateLimitResult =
  | { ok: true }
  // "visitor": this visitor sent too many messages this minute (429).
  // "visitor-daily": this visitor used up their messages for today (429).
  // "daily": all visitors together used today's messages (503).
  // "unavailable": the limit could not be checked (500). We never let a request through
  // without checking, so a broken or slow database can't open the door to unlimited requests.
  | { ok: false; reason: "visitor" | "visitor-daily" | "daily" | "unavailable" };

type RatelimitResponse = Awaited<ReturnType<Ratelimit["limit"]>>;

// Give up on Redis after this long and refuse the request.
const REDIS_TIMEOUT_MS = 3_000;

type Limiters = { visitor: Ratelimit; visitorDaily: Ratelimit; daily: Ratelimit };
let limiters: Limiters | null = null;

function getLimiters(): Limiters | null {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) {
    console.error("Rate limit: KV_REST_API_URL or KV_REST_API_TOKEN is missing");
    return null;
  }
  if (!limiters) {
    const redis = new Redis({ url, token });
    limiters = {
      visitor: new Ratelimit({
        redis,
        prefix: "chat:visitor",
        limiter: Ratelimit.slidingWindow(MESSAGES_PER_VISITOR_PER_MINUTE, "1 m"),
        timeout: REDIS_TIMEOUT_MS,
      }),
      visitorDaily: new Ratelimit({
        redis,
        prefix: "chat:visitor-daily",
        limiter: Ratelimit.fixedWindow(MESSAGES_PER_VISITOR_PER_DAY, "1 d"),
        timeout: REDIS_TIMEOUT_MS,
      }),
      daily: new Ratelimit({
        redis,
        prefix: "chat:daily",
        limiter: Ratelimit.fixedWindow(MESSAGES_PER_DAY, "1 d"),
        timeout: REDIS_TIMEOUT_MS,
      }),
    };
  }
  return limiters;
}

// Turns one limiter's answer into a result. On a timeout the library answers "success" to let
// the request through; we refuse instead.
function toResult(
  response: RatelimitResponse,
  reason: "visitor" | "visitor-daily" | "daily",
): RateLimitResult {
  if (response.reason === "timeout") {
    return { ok: false, reason: "unavailable" };
  }
  return response.success ? { ok: true } : { ok: false, reason };
}

// Step 1: at most MESSAGES_PER_VISITOR_PER_MINUTE requests a minute from one visitor.
export async function checkMinuteLimit(visitorId: string): Promise<RateLimitResult> {
  const current = getLimiters();
  if (!current) {
    return { ok: false, reason: "unavailable" };
  }
  try {
    return toResult(await current.visitor.limit(visitorId), "visitor");
  } catch (error) {
    console.error("Rate limit error:", error);
    return { ok: false, reason: "unavailable" };
  }
}

// Step 2: this visitor's daily limit, then the whole site's. The site's limit is charged only
// when the visitor's passed, so one busy visitor can't use up the day for everyone.
export async function checkDailyLimits(visitorId: string): Promise<RateLimitResult> {
  const current = getLimiters();
  if (!current) {
    return { ok: false, reason: "unavailable" };
  }
  try {
    const visitorDaily = toResult(await current.visitorDaily.limit(visitorId), "visitor-daily");
    if (!visitorDaily.ok) {
      return visitorDaily;
    }
    return toResult(await current.daily.limit("all"), "daily");
  } catch (error) {
    console.error("Rate limit error:", error);
    return { ok: false, reason: "unavailable" };
  }
}

// Who is asking: the visitor's IP address. On Vercel these headers are set by Vercel itself,
// so a visitor can't fake them to get a fresh limit.
export function getVisitorId(request: Request): string {
  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return toVisitorKey(realIp.trim());
  }
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return toVisitorKey(forwarded.split(",")[0].trim());
  }
  return "unknown";
}

// One IPv6 user usually owns a whole block of addresses (a "/64": every address that starts
// with the same first 4 groups) and could use a new one for each request. So an IPv6 address is
// counted by its first 4 groups. An IPv4 address is counted as it is.
export function toVisitorKey(ip: string): string {
  const address = ip.split("%")[0].toLowerCase(); // drop a zone like "%eth0"
  if (!address.includes(":")) {
    return address;
  }
  // An IPv4 address written as IPv6, like "::ffff:1.2.3.4".
  const mappedIpv4 = address.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mappedIpv4) {
    return mappedIpv4[1];
  }
  // "::" stands for as many groups of zeros as are missing (8 groups in all).
  const halves = address.split("::");
  if (halves.length > 2) {
    return address;
  }
  const left = halves[0] ? halves[0].split(":") : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const missing = 8 - left.length - right.length;
  if (missing < 0 || (halves.length === 1 && missing !== 0)) {
    return address;
  }
  const groups = [...left, ...Array<string>(missing).fill("0"), ...right];
  if (!groups.every((group) => /^[0-9a-f]{1,4}$/.test(group))) {
    return address;
  }
  const prefix = groups.slice(0, 4).map((group) => parseInt(group, 16).toString(16));
  return `${prefix.join(":")}::/64`;
}
