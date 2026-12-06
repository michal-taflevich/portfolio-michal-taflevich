import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { MESSAGES_PER_DAY, MESSAGES_PER_VISITOR_PER_MINUTE } from "./config";

// The request counts live in Upstash Redis, not in the server's memory: on Vercel each server
// instance has its own memory and loses it often, so an in-memory counter barely limits anything.
// The URL and token are added to the project by Vercel when the database is connected.

export type RateLimitResult =
  | { ok: true }
  // "visitor": this visitor sent too many messages (429).
  // "daily": all visitors together used today's messages (503).
  // "unavailable": the limit could not be checked (503). We never let a request through
  // without checking, so a broken or slow database can't open the door to unlimited requests.
  | { ok: false; reason: "visitor" | "daily" | "unavailable" };

// Give up on Redis after this long and refuse the request.
const REDIS_TIMEOUT_MS = 3_000;

type Limiters = { visitor: Ratelimit; daily: Ratelimit };
let limiters: Limiters | null = null;

function getLimiters(): Limiters | null {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) {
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

export async function checkRateLimit(visitorId: string): Promise<RateLimitResult> {
  const current = getLimiters();
  if (!current) {
    console.error("Rate limit: KV_REST_API_URL or KV_REST_API_TOKEN is missing");
    return { ok: false, reason: "unavailable" };
  }
  try {
    const visitor = await current.visitor.limit(visitorId);
    // On a timeout the library answers "success" to let the request through. We refuse instead.
    if (visitor.reason === "timeout") {
      return { ok: false, reason: "unavailable" };
    }
    if (!visitor.success) {
      return { ok: false, reason: "visitor" };
    }
    // Checked only for messages the visitor may send, so one busy visitor can't use up the day.
    const daily = await current.daily.limit("all");
    if (daily.reason === "timeout") {
      return { ok: false, reason: "unavailable" };
    }
    if (!daily.success) {
      return { ok: false, reason: "daily" };
    }
    return { ok: true };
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
    return realIp.trim();
  }
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return "unknown";
}
