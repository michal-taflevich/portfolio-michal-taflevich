import { MAX_ASSISTANT_MESSAGE_LENGTH, MAX_MESSAGE_LENGTH, MAX_MESSAGES } from "./config";

// A message the way the model receives it: only a role and plain text.
export type ChatMessage = { role: "user" | "assistant"; content: string };

export type ValidationResult = { ok: true; messages: ChatMessage[] } | { ok: false; error: string };

// Never trust what the browser sends. This checks the request body and keeps only what
// the model needs: the text of the last few user/assistant messages.
// Anything else (a "system" role, files, extra fields) is dropped, so a visitor can't
// sneak in their own instructions.
export function validateChatRequest(body: unknown): ValidationResult {
  if (typeof body !== "object" || body === null || !("messages" in body)) {
    return { ok: false, error: "Invalid request" };
  }
  const { messages } = body;
  if (!Array.isArray(messages) || messages.length === 0) {
    return { ok: false, error: "Invalid request" };
  }

  const recent = messages.slice(-MAX_MESSAGES);
  const result: ChatMessage[] = [];
  for (const [index, message] of recent.entries()) {
    const role = message?.role;
    if (role !== "user" && role !== "assistant") {
      return { ok: false, error: "Invalid request" };
    }
    let content = getText(message);
    if (content === null) {
      return { ok: false, error: "Invalid request" };
    }
    if (role === "user" && content.length > MAX_MESSAGE_LENGTH) {
      return {
        ok: false,
        error: `Your message is too long (max ${MAX_MESSAGE_LENGTH} characters)`,
      };
    }
    // Earlier answers come from the browser too, so they could be faked and very long.
    if (role === "assistant") {
      content = content.slice(0, MAX_ASSISTANT_MESSAGE_LENGTH);
    }
    if (content.trim() === "") {
      // The model rejects empty messages. The visitor's new message must have text;
      // an empty earlier message (e.g. an answer that broke before any text) is skipped.
      if (index === recent.length - 1) {
        return { ok: false, error: "Please type a message" };
      }
      continue;
    }
    result.push({ role, content });
  }

  if (result[result.length - 1].role !== "user") {
    return { ok: false, error: "Please type a message" };
  }
  // The model expects the conversation to start with a user message.
  while (result[0].role !== "user") {
    result.shift();
  }
  return { ok: true, messages: result };
}

// useChat sends each message as { role, parts: [{ type: "text", text }] }.
// Returns the text parts joined by new lines, or null if the message has the wrong shape.
function getText(message: unknown): string | null {
  if (typeof message !== "object" || message === null || !("parts" in message)) {
    return null;
  }
  const { parts } = message;
  if (!Array.isArray(parts)) {
    return null;
  }
  const texts: string[] = [];
  for (const part of parts) {
    if (part?.type === "text" && typeof part.text === "string") {
      texts.push(part.text);
    }
  }
  return texts.join("\n");
}
