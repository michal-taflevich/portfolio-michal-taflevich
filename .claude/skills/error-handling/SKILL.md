---
name: error-handling
description: Error-handling rules for this portfolio site, especially the AI chat (app/api/chat and the chat UI). Use when writing or reviewing code that calls the AI model, handles API responses, or shows the chat to visitors.
---

# Error-handling rules

## 1. The server never crashes (`app/api/chat/route.ts`)

- Wrap every call to the AI model in `try/catch`.
- Return the right status code:
  - `400` - bad input (empty message, too long, wrong shape).
  - `429` - too many requests from one visitor ("try again in a minute").
  - `500` - something broke on our side.
- Log the full error on the server (`console.error`). Send the visitor only a short message.

## 2. The visitor always knows what is happening (chat UI)

- On error, show a clear message ("Something went wrong, please try again") - never a blank screen or a frozen chat.
- Show a "Try again" button.
- If an answer stops in the middle, keep the part that arrived and say it was cut off.
- Disable the send button while the AI is answering.

## 3. Special cases

- Budget or rate limit reached: the chat says "The chat is not available right now". The rest of the site keeps working.
- The AI takes too long: stop waiting after a set time and show an error.

## When reviewing

For each rule above that the diff breaks, report the file and line and explain in one sentence what the visitor would experience.
