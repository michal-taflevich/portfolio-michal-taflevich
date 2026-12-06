import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { APICallError } from "ai";

// Fake useChat, so tests control what the chat shows and never call the server.
const { useChat } = vi.hoisted(() => ({ useChat: vi.fn() }));
vi.mock("@ai-sdk/react", () => ({ useChat }));

import Chat, { errorMessage } from "../components/Chat";

const sendMessage = vi.fn();
const regenerate = vi.fn();
const chatState = (state: Record<string, unknown> = {}) => {
  useChat.mockReturnValue({
    messages: [],
    status: "ready",
    error: undefined,
    sendMessage,
    regenerate,
    stop: vi.fn(),
    clearError: vi.fn(),
    ...state,
  });
};
const message = (id: string, role: string, text: string) => ({
  id,
  role,
  parts: [{ type: "text", text }],
});
const apiError = (statusCode: number, responseBody: string) =>
  new APICallError({
    message: "failed",
    url: "/api/chat",
    requestBodyValues: {},
    statusCode,
    responseBody,
  });

beforeEach(() => {
  chatState();
});

// The chat starts closed behind a floating button: render it and click the button.
const toggle = () =>
  screen.getByRole("button", { name: /^Ask About Me: chat with my AI assistant/ });
const openChat = () => {
  render(<Chat />);
  fireEvent.click(toggle());
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

test("starts closed, and the floating button opens it with the cursor in the input", () => {
  render(<Chat />);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(toggle().getAttribute("aria-expanded")).toBe("false");

  fireEvent.click(toggle());
  expect(screen.getByRole("dialog", { name: "Ask About Me" })).toBeDefined();
  expect(toggle().getAttribute("aria-expanded")).toBe("true");
  expect(document.activeElement).toBe(screen.getByLabelText("Your question"));
});

test("the close button closes the chat and gives focus back to the floating button", () => {
  openChat();
  fireEvent.click(screen.getByRole("button", { name: "Close chat" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(toggle());
});

test("the Escape key closes the chat", () => {
  openChat();
  fireEvent.keyDown(screen.getByLabelText("Your question"), { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("the Escape key closes the chat even when the focus is outside it", () => {
  openChat();
  fireEvent.keyDown(document.body, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("the closed button says what it is, and its name starts with the words it shows", () => {
  render(<Chat />);
  expect(toggle().textContent).toContain("Ask About Me");
  expect(toggle().getAttribute("aria-label")).toMatch(/^Ask About Me/);
});

test("Escape while a word is being composed (e.g. Japanese input) does not close the chat", () => {
  openChat();
  fireEvent.keyDown(screen.getByLabelText("Your question"), { key: "Escape", isComposing: true });
  expect(screen.getByRole("dialog")).toBeDefined();
});

// jsdom has no layout, so fake the message list's sizes and scroll position.
const fakeScroll = () => {
  const list = document.querySelector("#chat [aria-live]") as HTMLElement;
  const box = { scrollTop: 0, scrollHeight: 500, clientHeight: 200 };
  for (const key of ["scrollTop", "scrollHeight", "clientHeight"] as const) {
    Object.defineProperty(list, key, {
      configurable: true,
      get: () => box[key],
      set: (value: number) => (box[key] = value),
    });
  }
  return { list, box };
};

test("shows the newest message when the chat opens", () => {
  chatState({ messages: [message("1", "user", "Hi"), message("2", "assistant", "Hello")] });
  render(<Chat />);
  const { box } = fakeScroll();
  fireEvent.click(toggle());
  expect(box.scrollTop).toBe(500);
});

test("follows a streaming answer, but not after the visitor scrolls up to read", () => {
  chatState({ status: "streaming", messages: [message("1", "user", "Hi")] });
  const { rerender } = render(<Chat />);
  const { list, box } = fakeScroll();
  fireEvent.click(toggle());

  // At the bottom: a new chunk of the answer scrolls down to it.
  box.scrollHeight = 600;
  chatState({
    status: "streaming",
    messages: [message("1", "user", "Hi"), message("2", "assistant", "Michal")],
  });
  rerender(<Chat />);
  expect(box.scrollTop).toBe(600);

  // The visitor scrolls up: the next chunk leaves them where they are.
  box.scrollTop = 0;
  fireEvent.scroll(list);
  box.scrollHeight = 700;
  chatState({
    status: "streaming",
    messages: [message("1", "user", "Hi"), message("2", "assistant", "Michal studies")],
  });
  rerender(<Chat />);
  expect(box.scrollTop).toBe(0);
});

test("marks the button when an answer or error arrives while the chat is closed", () => {
  chatState({ status: "streaming", messages: [message("1", "user", "Hi")] });
  const { rerender } = render(<Chat />);
  fireEvent.click(toggle());
  fireEvent.click(screen.getByRole("button", { name: "Close chat" }));
  expect(toggle().getAttribute("aria-label")).toBe("Ask About Me: chat with my AI assistant");

  chatState({
    status: "ready",
    messages: [message("1", "user", "Hi"), message("2", "assistant", "Hello")],
  });
  rerender(<Chat />);
  expect(toggle().getAttribute("aria-label")).toBe(
    "Ask About Me: chat with my AI assistant (new message)",
  );
  expect(screen.getByText("New message in the chat")).toBeDefined();

  fireEvent.click(toggle());
  expect(toggle().getAttribute("aria-label")).toBe("Ask About Me: chat with my AI assistant");
});

test("the floating button closes the chat when it is open", () => {
  openChat();
  fireEvent.click(toggle());
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("keeps what the visitor typed after closing and opening again", () => {
  openChat();
  fireEvent.change(screen.getByLabelText("Your question"), {
    target: { value: "Half a question" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Close chat" }));
  fireEvent.click(toggle());
  expect((screen.getByLabelText("Your question") as HTMLInputElement).value).toBe(
    "Half a question",
  );
});

test("shows suggested questions, and clicking one sends it", () => {
  openChat();
  fireEvent.click(screen.getByRole("button", { name: "What does Michal study?" }));
  expect(sendMessage).toHaveBeenCalledWith({ text: "What does Michal study?" });
});

test("sends what the visitor typed and clears the box", () => {
  openChat();
  const input = screen.getByLabelText("Your question");
  fireEvent.change(input, { target: { value: "  Where does she study?  " } });
  fireEvent.click(screen.getByRole("button", { name: "Send" }));
  expect(sendMessage).toHaveBeenCalledWith({ text: "Where does she study?" });
  expect((input as HTMLInputElement).value).toBe("");
});

test("limits how long a question can be", () => {
  openChat();
  expect(screen.getByLabelText("Your question").getAttribute("maxLength")).toBe("500");
});

test("shows the conversation", () => {
  chatState({
    messages: [
      message("1", "user", "Hi"),
      message("2", "assistant", "Hello! Ask me about Michal."),
    ],
  });
  openChat();
  expect(screen.getByText("Hi")).toBeDefined();
  expect(screen.getByText("Hello! Ask me about Michal.")).toBeDefined();
});

test("shows the assistant's answers as markdown, but the visitor's words as plain text", async () => {
  chatState({
    messages: [
      message("1", "user", "Is **this** bold?"),
      message("2", "assistant", "Yes, **this** is bold."),
    ],
  });
  openChat();
  expect(screen.getByText("Is **this** bold?")).toBeDefined();
  // The markdown library loads lazily, so wait for it.
  const bold = await screen.findByText("this", { selector: "strong" });
  expect(bold.closest("div")?.textContent).toContain("Yes,");
});

test("disables sending while the assistant is answering", () => {
  chatState({ status: "streaming", messages: [message("1", "user", "Hi")] });
  openChat();
  fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "Another" } });
  expect(screen.getByRole("button", { name: "Send" }).hasAttribute("disabled")).toBe(true);
});

test("shows an error with a Try again button", () => {
  chatState({
    status: "error",
    error: new Error("boom"),
    messages: [message("1", "user", "Hi")],
  });
  openChat();
  expect(screen.getByRole("alert").textContent).toContain("Something went wrong, please try again");
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(regenerate).toHaveBeenCalled();
});

test("keeps an answer that broke halfway and says it was cut off", () => {
  chatState({
    status: "error",
    error: new Error("stream broke"),
    messages: [message("1", "user", "Hi"), message("2", "assistant", "Michal studies")],
  });
  openChat();
  expect(screen.getByText("Michal studies")).toBeDefined();
  expect(screen.getByRole("alert").textContent).toContain("The answer was cut off.");
});

test("shows the server's own message for rate limits and a closed chat", () => {
  expect(
    errorMessage(apiError(429, JSON.stringify({ error: "You're sending messages too fast" }))),
  ).toBe("You're sending messages too fast");
  expect(
    errorMessage(apiError(503, JSON.stringify({ error: "The chat is not available right now" }))),
  ).toBe("The chat is not available right now");
});

test("never shows the details of other errors", () => {
  expect(errorMessage(apiError(500, "stack trace with secrets"))).toBe(
    "Something went wrong, please try again",
  );
  expect(errorMessage(apiError(429, "not json"))).toBe("Something went wrong, please try again");
  expect(errorMessage(new Error("internal"))).toBe("Something went wrong, please try again");
});
