// All the chat's limits in one place. Change a number here, not in the code.

// One cheap model, reached through the Vercel AI Gateway (no API key in the code).
// Chosen because the AI Gateway's free monthly credit covers it (Claude Haiku is not included
// there), its provider keeps no data and doesn't train on visitors' questions, and it is fast.
export const CHAT_MODEL = "google/gemini-2.5-flash-lite";

// The longest answer the model may write (in tokens, roughly 3/4 of a word each).
export const MAX_OUTPUT_TOKENS = 400;

// Only the last messages are sent to the model, so a long chat doesn't cost more.
export const MAX_MESSAGES = 10;

// The longest message a visitor may send (in characters).
export const MAX_MESSAGE_LENGTH = 500;

// The longest earlier answer sent back to the model (in characters). The browser sends the
// chat history, so a visitor could fake long "assistant" messages; longer ones are cut.
// A real answer is at most MAX_OUTPUT_TOKENS tokens, which is well under this.
export const MAX_ASSISTANT_MESSAGE_LENGTH = 2_000;

// The largest request body the chat accepts (in characters), checked before it is parsed.
export const MAX_REQUEST_LENGTH = 100_000;

// Stop waiting for the model after this long (in milliseconds).
export const TIMEOUT_MS = 30_000;

// How many messages one visitor may send per minute.
export const MESSAGES_PER_VISITOR_PER_MINUTE = 10;

// How many messages one visitor may send per day. Keeps one visitor from using up the whole
// site's daily limit (below) and shutting the chat for everyone.
export const MESSAGES_PER_VISITOR_PER_DAY = 30;

// How many messages all visitors together may send per day. A second budget guard on top of
// the AI Gateway's free credit, in case many visitors (or one with many addresses) use the chat.
export const MESSAGES_PER_DAY = 300;

// The chat only answers when this environment variable is "true".
// Requests are limited per visitor (per minute and per day) and for the whole site per day
// (lib/chat/rate-limit.ts). Visitors who spread requests over many addresses can still use up
// the site's daily limit, which shuts the chat until the next day but never goes over budget.
// Turn it on only once the Upstash Redis database is connected; set it to anything else to
// switch the chat off at any time.
export function isChatEnabled() {
  return process.env.CHAT_ENABLED === "true";
}
