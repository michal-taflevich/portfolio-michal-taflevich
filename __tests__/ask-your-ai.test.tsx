import { afterEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import AskYourAi, { MCP_URL } from "../components/AskYourAi";

// Fakes the browser's clipboard, which the test environment doesn't have.
function fakeClipboard(writeText: () => Promise<void>) {
  const spy = vi.fn(writeText);
  vi.stubGlobal("navigator", { clipboard: { writeText: spy } });
  return spy;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("shows the heading and the server's address", () => {
  render(<AskYourAi />);
  expect(screen.getByRole("heading", { level: 2, name: "Ask your AI" })).toBeDefined();
  expect(screen.getByText(MCP_URL)).toBeDefined();
});

test("the button copies the address and says so", async () => {
  const writeText = fakeClipboard(() => Promise.resolve());
  render(<AskYourAi />);

  fireEvent.click(screen.getByRole("button", { name: "Copy the server address" }));

  expect(await screen.findByRole("button", { name: /^Copied!/ })).toBeDefined();
  expect(writeText).toHaveBeenCalledWith(MCP_URL);
});

test("says to copy by hand when the browser blocks copying", async () => {
  fakeClipboard(() => Promise.reject(new Error("blocked")));
  render(<AskYourAi />);

  fireEvent.click(screen.getByRole("button", { name: "Copy the server address" }));

  expect((await screen.findByRole("status")).textContent).toBe("Copy it by hand");
});

test("the Connectors link opens in a new, safe tab", () => {
  render(<AskYourAi />);
  const link = screen.getByRole("link", { name: "Connectors (opens in a new tab)" });
  expect(link.getAttribute("target")).toBe("_blank");
  expect(link.getAttribute("rel")).toBe("noopener noreferrer");
});
