import { createUIMessageStreamResponse, streamText, toUIMessageStream } from "ai";
import { CHAT_MODEL, isChatEnabled, MAX_OUTPUT_TOKENS, TIMEOUT_MS } from "@/lib/chat/config";
import { systemPrompt } from "@/lib/chat/system-prompt";
import { validateChatRequest } from "@/lib/chat/validate";

// This code runs only on the server. The visitor's browser never sees the model's
// credentials or the system prompt; it only gets the answer.
export async function POST(request: Request) {
  // Off switch: no call to the model (and no cost) unless the chat is enabled.
  if (!isChatEnabled()) {
    return Response.json({ error: "The chat is not available right now" }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const input = validateChatRequest(body);
  if (!input.ok) {
    return Response.json({ error: input.error }, { status: 400 });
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
