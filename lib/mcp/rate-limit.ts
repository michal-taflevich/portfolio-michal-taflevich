import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { getVisitorId } from "@/lib/chat/rate-limit";

// How many requests one address may send to the MCP server per minute. One question from an AI
// app takes a few requests, and people who use the same AI app can share an address, so this is
// higher than the chat's limit.
export const MCP_REQUESTS_PER_MINUTE = 60;

// Don't keep the caller waiting for Redis longer than this.
const REDIS_TIMEOUT_MS = 1_000;

let limiter: Ratelimit | null = null;

// The counts live in the same Upstash Redis database as the chat's, under their own prefix.
function getLimiter(): Ratelimit | null {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) {
    return null;
  }
  limiter ??= new Ratelimit({
    redis: new Redis({ url, token }),
    prefix: "mcp:visitor",
    limiter: Ratelimit.slidingWindow(MCP_REQUESTS_PER_MINUTE, "1 m"),
    timeout: REDIS_TIMEOUT_MS,
  });
  return limiter;
}

// Unlike the chat, a request goes through when the limit can't be checked (no database on a
// local computer, or Redis is down or slow): the tools return public data and cost no money.
// Before adding a tool that costs money, change this to refuse, like the chat does.
export async function isMcpRequestAllowed(request: Request): Promise<boolean> {
  const current = getLimiter();
  if (!current) {
    return true;
  }
  try {
    return (await current.limit(getVisitorId(request))).success;
  } catch (error) {
    console.error("MCP rate limit error:", error);
    return true;
  }
}
