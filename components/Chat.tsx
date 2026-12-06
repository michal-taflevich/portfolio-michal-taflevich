"use client";

import { useChat } from "@ai-sdk/react";
import { APICallError, type UIMessage } from "ai";
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { LuMessageCircle, LuX } from "react-icons/lu";
import { MAX_MESSAGE_LENGTH, TIMEOUT_MS } from "@/lib/chat/config";

// An answer as plain text: shown while the markdown library loads, or if it fails to load.
function PlainText({ text }: { text: string }) {
  return <span className="whitespace-pre-wrap">{text}</span>;
}

// The markdown library is only downloaded when the first answer is shown,
// so visitors who never use the chat don't load it.
// If the download fails (bad connection, or a new version of the site), answers stay plain text
// instead of the page crashing.
const ChatMarkdown = lazy(() =>
  import("@/components/ChatMarkdown").catch(() => ({ default: PlainText })),
);

// Questions a visitor can click instead of typing.
const suggestions = [
  "What does Michal study?",
  "What projects has she built?",
  "What kind of job is she looking for?",
];

// The messages our own server sends on purpose (see app/api/chat/route.ts) are safe to show.
// Anything else becomes a generic message, so no internal details reach the visitor.
const SHOWN_STATUSES = [400, 429, 503];
const GENERIC_ERROR = "Something went wrong, please try again";

export function errorMessage(error: Error): string {
  if (APICallError.isInstance(error) && SHOWN_STATUSES.includes(error.statusCode ?? 0)) {
    try {
      const body = JSON.parse(error.responseBody ?? "");
      if (typeof body.error === "string") {
        return body.error;
      }
    } catch {
      // Not our JSON: fall through to the generic message.
    }
  }
  return GENERIC_ERROR;
}

function textOf(message: UIMessage): string {
  return message.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("")
    .trim();
}

export default function Chat() {
  const [input, setInput] = useState("");
  const [timedOut, setTimedOut] = useState(false);
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  // True while the visitor is at the bottom of the conversation (not scrolled up to read).
  const atBottomRef = useRef(true);
  const { messages, sendMessage, status, error, regenerate, stop, clearError } = useChat();

  const busy = status === "submitted" || status === "streaming";
  const failed = error !== undefined || timedOut;

  // Changes whenever something new happens in the chat: a message, an answer starting or ending, an error.
  // We remember it when the chat closes; if it changes while closed, the button shows a "new" dot.
  const activity = `${messages.length}|${status}|${failed}`;
  const [seenActivity, setSeenActivity] = useState(activity);
  const unseen = !open && activity !== seenActivity;

  // If the answer takes too long, stop waiting and show an error.
  // A little longer than the server's own timeout, so the server usually answers first.
  useEffect(() => {
    if (!busy) {
      return;
    }
    const timer = setTimeout(() => {
      stop();
      setTimedOut(true);
    }, TIMEOUT_MS + 5_000);
    return () => clearTimeout(timer);
  }, [busy, stop]);

  // When the chat opens, put the cursor in the input so the visitor can type right away.
  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  // When the chat opens, show the newest message.
  useEffect(() => {
    const list = listRef.current;
    if (open && list) {
      list.scrollTop = list.scrollHeight;
      atBottomRef.current = true;
    }
  }, [open]);

  // Scroll to the newest message, unless the visitor scrolled up to read.
  const followNewest = useCallback(() => {
    const list = listRef.current;
    if (open && list && atBottomRef.current) {
      list.scrollTop = list.scrollHeight;
    }
  }, [open]);

  // Follow messages and errors as they arrive.
  useEffect(() => {
    followNewest();
  }, [followNewest, messages, failed]);

  const close = useCallback(() => {
    setOpen(false);
    setSeenActivity(activity);
    toggleRef.current?.focus();
  }, [activity]);

  // Escape closes the chat, wherever the focus is on the page.
  useEffect(() => {
    if (!open) {
      return;
    }
    function onKeyDown(event: KeyboardEvent) {
      // While an input method (e.g. Japanese) is composing a word, Escape cancels the word instead.
      if (event.key === "Escape" && !event.isComposing) {
        close();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) {
      return;
    }
    setTimedOut(false);
    clearError();
    void sendMessage({ text: trimmed });
    setInput("");
  }

  function retry() {
    setTimedOut(false);
    clearError();
    void regenerate();
  }

  const last = messages.at(-1);
  // The answer broke halfway: keep what arrived and say it was cut off.
  const cutOff = failed && last?.role === "assistant" && textOf(last) !== "";

  return (
    <>
      {/* The window stays on the page while closed (just hidden), so the conversation keeps its place. */}
      <section
        id="chat"
        role="dialog"
        aria-labelledby="chat-heading"
        hidden={!open}
        className={`${open ? "flex" : "hidden"} fixed right-4 bottom-24 z-50 max-h-[calc(100dvh-11rem)] w-[calc(100vw-2rem)] flex-col rounded-2xl border border-zinc-200 bg-white p-4 shadow-xl sm:right-6 sm:w-96 dark:border-zinc-800 dark:bg-zinc-950`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="chat-heading"
              className="text-lg font-semibold tracking-tight text-black dark:text-zinc-50"
            >
              Ask About Me
            </h2>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              An AI assistant that answers questions about my studies, projects and experience.
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close chat"
            className="rounded-md p-1 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
          >
            <LuX aria-hidden="true" className="size-5" />
          </button>
        </div>

        <div
          ref={listRef}
          onScroll={(event) => {
            const list = event.currentTarget;
            atBottomRef.current = list.scrollHeight - list.scrollTop - list.clientHeight < 40;
          }}
          aria-live="polite"
          className="mt-4 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto"
        >
          {messages.length === 0 && (
            <div className="flex flex-wrap justify-center gap-2 py-4">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => send(suggestion)}
                  className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          {messages.map((message) => {
            const text = textOf(message);
            if (!text) {
              return null;
            }
            const fromVisitor = message.role === "user";
            return (
              <div
                key={message.id}
                dir="auto"
                className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm leading-6 wrap-break-word ${
                  fromVisitor
                    ? "self-end whitespace-pre-wrap bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "self-start bg-zinc-100 text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                }`}
              >
                <span className="sr-only">{fromVisitor ? "You: " : "Assistant: "}</span>
                {/* The visitor's own words stay plain text; only the model's answers are markdown. */}
                {fromVisitor ? (
                  text
                ) : (
                  // Until the markdown library arrives, show the answer as plain text.
                  // Once it arrives the answer can get taller, so follow it to the bottom again.
                  <Suspense fallback={<PlainText text={text} />}>
                    <ChatMarkdown text={text} onShown={followNewest} />
                  </Suspense>
                )}
              </div>
            );
          })}

          {status === "submitted" && (
            <p className="self-start text-sm text-zinc-500 dark:text-zinc-400">Thinking…</p>
          )}

          {failed && (
            <div
              role="alert"
              className="flex flex-wrap items-center gap-3 self-start text-sm text-red-700 dark:text-red-400"
            >
              <span>
                {cutOff
                  ? "The answer was cut off."
                  : timedOut
                    ? "The answer is taking too long."
                    : errorMessage(error!)}
              </span>
              <button
                type="button"
                onClick={retry}
                className="rounded-md border border-red-300 px-2 py-1 font-medium hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950"
              >
                Try again
              </button>
            </div>
          )}
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            send(input);
          }}
          className="mt-4 flex gap-2"
        >
          <label htmlFor="chat-input" className="sr-only">
            Your question
          </label>
          <input
            ref={inputRef}
            id="chat-input"
            dir="auto"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            maxLength={MAX_MESSAGE_LENGTH}
            placeholder="Ask a question about Michal…"
            autoComplete="off"
            className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-base text-zinc-900 outline-none sm:text-sm focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-700 dark:text-zinc-100"
          />
          <button
            type="submit"
            disabled={busy || input.trim() === ""}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-opacity disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900"
          >
            Send
          </button>
        </form>
      </section>

      {/* Tells screen-reader users about a new reply or error that came while the chat was closed. */}
      <p aria-live="polite" className="sr-only">
        {unseen ? "New message in the chat" : ""}
      </p>

      <button
        ref={toggleRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-label={
          unseen
            ? "Ask About Me: chat with my AI assistant (new message)"
            : "Ask About Me: chat with my AI assistant"
        }
        aria-expanded={open}
        aria-controls="chat"
        className={`fixed right-4 bottom-4 z-50 flex h-14 items-center justify-center gap-2 rounded-full bg-zinc-900 text-white shadow-lg transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:outline-none sm:right-6 sm:bottom-6 dark:bg-zinc-100 dark:text-zinc-900 ${
          open ? "w-14" : "px-5"
        }`}
      >
        {open ? (
          <LuX aria-hidden="true" className="size-6" />
        ) : (
          <>
            <LuMessageCircle aria-hidden="true" className="size-6" />
            <span className="text-sm font-medium">Ask About Me</span>
          </>
        )}
        {unseen && (
          <span
            aria-hidden="true"
            className="absolute top-0 right-0 size-3.5 rounded-full border-2 border-white bg-red-500 dark:border-zinc-900"
          />
        )}
      </button>
    </>
  );
}
