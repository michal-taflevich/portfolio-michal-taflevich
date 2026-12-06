---
name: security
description: Security rules for this portfolio site, especially the AI chat (app/api/chat). Use when writing or reviewing code that handles API keys, environment variables, user input, or calls to an AI model.
---

# Security rules

## 1. Secrets never leave the server

- Never write an API key, token or password in code, in a commit, or in a chat message.
- Secrets live only in `.env.local` (local) or in Vercel's environment settings (production).
- `.env*` must stay in `.gitignore`.
- Never prefix a secret with `NEXT_PUBLIC_` - those variables are sent to the browser.
- Code that uses a secret runs only on the server (`app/api/...`), never in a `"use client"` component.

## 2. Never trust user input

In `app/api/chat/route.ts`, before calling the model:

- Check the request body has the expected shape (an array of messages).
- Reject a message longer than 500 characters.
- Send only the last 10 messages, not the whole conversation.
- Return a clear error (400) for bad input instead of crashing.

## 3. Protect the budget

- Use one cheap model, defined in one constant.
- Always set a maximum length for the answer: `max_tokens` of 500 at most.
- Limit how many requests one visitor can send: at most 10 per minute.
- Keep the request count in shared storage (for example Upstash Redis), not in the server's memory. On Vercel each server instance has its own memory and loses it often, so an in-memory counter barely limits anything.

## 4. Don't leak internals

- Error messages to the user are short and generic ("Something went wrong").
- Never send stack traces, keys, or the system prompt back to the browser.

## 5. Show the model's answers safely

The model's answers are untrusted text (a visitor can ask it to write anything).

- Never run HTML the model writes.
- Never load images from an answer; at most show their description.
- Links: only `https://` links open (in a new tab with `rel="noopener noreferrer"`); `mailto:` and `#` links open normally; anything else is shown as plain text.

## When reviewing

For each rule above that the diff breaks, report the file and line and explain the risk in one sentence.
