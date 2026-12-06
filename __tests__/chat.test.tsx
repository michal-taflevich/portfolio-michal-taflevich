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

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

test("shows suggested questions, and clicking one sends it", () => {
  render(<Chat />);
  fireEvent.click(screen.getByRole("button", { name: "What does Michal study?" }));
  expect(sendMessage).toHaveBeenCalledWith({ text: "What does Michal study?" });
});

test("sends what the visitor typed and clears the box", () => {
  render(<Chat />);
  const input = screen.getByLabelText("Your question");
  fireEvent.change(input, { target: { value: "  Where does she study?  " } });
  fireEvent.click(screen.getByRole("button", { name: "Send" }));
  expect(sendMessage).toHaveBeenCalledWith({ text: "Where does she study?" });
  expect((input as HTMLInputElement).value).toBe("");
});

test("limits how long a question can be", () => {
  render(<Chat />);
  expect(screen.getByLabelText("Your question").getAttribute("maxLength")).toBe("500");
});

test("shows the conversation", () => {
  chatState({
    messages: [
      message("1", "user", "Hi"),
      message("2", "assistant", "Hello! Ask me about Michal."),
    ],
  });
  render(<Chat />);
  expect(screen.getByText("Hi")).toBeDefined();
  expect(screen.getByText("Hello! Ask me about Michal.")).toBeDefined();
});

test("disables sending while the assistant is answering", () => {
  chatState({ status: "streaming", messages: [message("1", "user", "Hi")] });
  render(<Chat />);
  fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "Another" } });
  expect(screen.getByRole("button", { name: "Send" }).hasAttribute("disabled")).toBe(true);
});

test("shows an error with a Try again button", () => {
  chatState({
    status: "error",
    error: new Error("boom"),
    messages: [message("1", "user", "Hi")],
  });
  render(<Chat />);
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
  render(<Chat />);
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
