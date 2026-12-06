import { createUIMessageStreamResponse, streamText, toUIMessageStream } from "ai";
import {
  CHAT_MODEL,
  isChatEnabled,
  MAX_OUTPUT_TOKENS,
  MAX_REQUEST_LENGTH,
  TIMEOUT_MS,
} from "@/lib/chat/config";
import { systemPrompt } from "@/lib/chat/system-prompt";
import {
  checkDailyLimits,
  checkMinuteLimit,
  getVisitorId,
  type RateLimitResult,
} from "@/lib/chat/rate-limit";
import { validateChatRequest } from "@/lib/chat/validate";

// This code runs only on the server. The visitor's browser never sees the model's
// credentials or the system prompt; it only gets the answer.
export async function POST(request: Request) {
  // Off switch: no call to the model (and no cost) unless the chat is enabled.
  if (!isChatEnabled()) {
    return Response.json({ error: "The chat is not available right now" }, { status: 503 });
  }

  // The per-minute limit is checked before reading the message, so a flood of requests is
  // stopped as early as possible.
  const visitorId = getVisitorId(request);
  const minuteLimit = await checkMinuteLimit(visitorId);
  if (!minuteLimit.ok) {
    return rateLimitResponse(minuteLimit);
  }

  let body: unknown;
  try {
    // Refuse a huge body before parsing it, so it can't waste memory or reach the model.
    const text = await request.text();
    if (text.length > MAX_REQUEST_LENGTH) {
      return Response.json({ error: "Invalid request" }, { status: 400 });
    }
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const input = validateChatRequest(body);
  if (!input.ok) {
    return Response.json({ error: input.error }, { status: 400 });
  }

  // The daily limits are charged only for messages that will reach the model.
  const dailyLimits = await checkDailyLimits(visitorId);
  if (!dailyLimits.ok) {
    return rateLimitResponse(dailyLimits);
  }

  try {
    const result = streamText({
      model: CHAT_MODEL,
      instructions: systemPrompt,
      messages: input.messages,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      timeout: TIMEOUT_MS,
      onError: ({ error }) => {
        console.error("Chat stream error:", error);
      },
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({
        stream: result.stream,
        // If the answer breaks halfway, the visitor gets a short message, never the details.
        onError: () => "Something went wrong, please try again",
      }),
    });
  } catch (error) {
    console.error("Chat error:", error);
    return Response.json({ error: "Something went wrong, please try again" }, { status: 500 });
  }
}

// The answer to a request that a rate limit refused. The status codes follow the
// error-handling rules: 429 for this visitor, 503 for the site's budget, 500 for our own failure.
function rateLimitResponse(limit: Exclude<RateLimitResult, { ok: true }>) {
  switch (limit.reason) {
    case "visitor":
      return Response.json(
        { error: "You're sending messages too fast - try again in a minute" },
        { status: 429 },
      );
    case "visitor-daily":
      return Response.json(
        { error: "You've reached today's message limit - try again tomorrow" },
        { status: 429 },
      );
    case "daily":
      return Response.json({ error: "The chat is not available right now" }, { status: 503 });
    case "unavailable":
      return Response.json({ error: "Something went wrong, please try again" }, { status: 500 });
  }
}
