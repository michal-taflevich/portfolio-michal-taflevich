---
name: error-handling
description: Error-handling rules for this portfolio site, especially the AI chat (app/api/chat and the chat UI). Use when writing or reviewing code that calls the AI model, handles API responses, or shows the chat to visitors.
---

# Error-handling rules

## 1. The server never crashes (`app/api/chat/route.ts`)

- Wrap every call to the AI model in `try/catch`.
- Before the answer starts streaming, return the right status code:
  - `400` - bad input (empty message, too long, wrong shape).
  - `429` - this visitor sent too many requests ("You're sending messages too fast - try again in a minute").
  - `503` - the site's overall budget is used up ("The chat is not available right now").
  - `500` - something broke on our side.
- Once the answer has started streaming, the status (`200`) is already sent and can't be changed. If something breaks then, end the stream with an error marker so the UI can show that the answer was cut off.
- Log the full error on the server (`console.error`). Send the visitor only a short message.

## 2. The visitor always knows what is happening (chat UI)

- On error, show a clear message ("Something went wrong, please try again") - never a blank screen or a frozen chat.
- Show a "Try again" button.
- If an answer stops in the middle (stream error marker or lost connection), keep the part that arrived and say it was cut off.
- Disable the send button while the AI is answering.
- If the chat can be closed (for example a floating button), an answer or error that arrives while it is closed must still be noticeable: a mark on the button and an announcement for screen readers.

## 3. Special cases

- One visitor sent too many messages (`429`): the chat says "You're sending messages too fast - try again in a minute".
- The site's overall budget is used up (`503`): the chat says "The chat is not available right now". The rest of the site keeps working.
- The AI takes too long: stop waiting after 30 seconds and show an error.

## When reviewing

For each rule above that the diff breaks, report the file and line and explain in one sentence what the visitor would experience.
