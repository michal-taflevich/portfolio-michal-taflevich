import { afterEach, expect, test, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

// Fake useChat with one answer, and make the markdown library fail to download.
const { useChat } = vi.hoisted(() => ({ useChat: vi.fn() }));
vi.mock("@ai-sdk/react", () => ({ useChat }));
vi.mock("@/components/ChatMarkdown", () => {
  throw new Error("Failed to load the chunk");
});

import Chat from "../components/Chat";

afterEach(() => {
  cleanup();
});

test("if the markdown library can't load, answers show as plain text and nothing crashes", async () => {
  useChat.mockReturnValue({
    messages: [
      { id: "1", role: "user", parts: [{ type: "text", text: "Hi" }] },
      { id: "2", role: "assistant", parts: [{ type: "text", text: "**Michal** studies at HIT" }] },
    ],
    status: "ready",
    error: undefined,
    sendMessage: vi.fn(),
    regenerate: vi.fn(),
    stop: vi.fn(),
    clearError: vi.fn(),
  });
  render(<Chat />);
  fireEvent.click(screen.getByRole("button", { name: /^Ask About Me/ }));

  // Let the failed download settle and React finish updating; the answer is still there as plain text.
  await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
  expect(screen.getByText("**Michal** studies at HIT")).toBeDefined();
  expect(screen.getByRole("dialog")).toBeDefined();
});
