// All the chat's limits in one place. Change a number here, not in the code.

// One cheap model, reached through the Vercel AI Gateway (no API key in the code).
export const CHAT_MODEL = "anthropic/claude-haiku-5.5";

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

// The chat only answers when this environment variable is "true".
// Do NOT set it to "true" until per-visitor rate limiting is added: without it, one visitor
// can send unlimited requests and use up the whole budget. It can also switch the chat off
// at any time.
export function isChatEnabled() {
  return process.env.CHAT_ENABLED === "true";
}
