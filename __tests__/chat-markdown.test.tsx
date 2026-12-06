import { afterEach, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import ChatMarkdown from "../components/ChatMarkdown";

afterEach(() => {
  cleanup();
});

test("shows bold text and lists", () => {
  const { container } = render(
    <ChatMarkdown
      text={"**Michal** studies at HIT.\n\n- React\n- Python\n\n1. First\n2. Second"}
    />,
  );
  expect(container.querySelector("strong")?.textContent).toBe("Michal");
  expect([...container.querySelectorAll("ul li")].map((li) => li.textContent)).toEqual([
    "React",
    "Python",
  ]);
  expect(container.querySelectorAll("ol li")).toHaveLength(2);
});

test("links open safely in a new tab, and plain web addresses become links", () => {
  render(
    <ChatMarkdown text={"See [her GitHub](https://github.com/example) or https://example.com"} />,
  );
  const link = screen.getByRole("link", { name: "her GitHub" });
  expect(link.getAttribute("href")).toBe("https://github.com/example");
  expect(link.getAttribute("target")).toBe("_blank");
  expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  expect(screen.getByRole("link", { name: "https://example.com" })).toBeDefined();
});

test("never runs HTML the model writes", () => {
  const { container } = render(
    <ChatMarkdown text={'Hi <img src="x" onerror="alert(1)"> <script>alert(2)</script> there'} />,
  );
  expect(container.querySelector("img")).toBeNull();
  expect(container.querySelector("script")).toBeNull();
  expect(container.querySelector("[onerror]")).toBeNull();
});

test("dangerous links like javascript: become plain text", () => {
  const { container } = render(<ChatMarkdown text={"[click me](javascript:alert(1))"} />);
  expect(container.querySelector("a")).toBeNull();
  expect(container.textContent).toBe("click me");
});

test("links missing https:// become plain text, so clicking can't leave the site", () => {
  const { container } = render(<ChatMarkdown text={"[my LinkedIn](linkedin.com/in/michal)"} />);
  expect(container.querySelector("a")).toBeNull();
  expect(container.textContent).toBe("my LinkedIn");
});

test("http:// links are not secure, so they become plain text", () => {
  const { container } = render(<ChatMarkdown text={"[old site](http://example.com)"} />);
  expect(container.querySelector("a")).toBeNull();
  expect(container.textContent).toBe("old site");
});

test("never loads images, but shows their description", () => {
  const { container } = render(
    <ChatMarkdown text={"Look ![a photo](https://tracker.example/pixel.png) here"} />,
  );
  expect(container.querySelector("img")).toBeNull();
  expect(container.innerHTML).not.toContain("tracker.example");
  expect(container.textContent).toBe("Look a photo here");
});

test("keeps single line breaks, so lines don't run together", () => {
  const { container } = render(
    <ChatMarkdown text={"LinkedIn: michal\nGitHub: michal\nEmail: michal"} />,
  );
  expect(container.querySelectorAll("br")).toHaveLength(2);
});

test("shows headings as bold lines, not as real page headings", () => {
  const { container } = render(<ChatMarkdown text={"# My projects\n\n## Web"} />);
  expect(container.querySelector("h1, h2, h3, h4, h5, h6")).toBeNull();
  expect(screen.getByText("My projects").className).toContain("font-semibold");
});

test("email links and links within the page don't open a new tab", () => {
  render(<ChatMarkdown text={"[Email](mailto:me@example.com) or [Contact](#contact)"} />);
  for (const name of ["Email", "Contact"]) {
    const link = screen.getByRole("link", { name });
    expect(link.getAttribute("target")).toBeNull();
    expect(link.getAttribute("rel")).toBeNull();
  }
});

test("wide tables and code scroll inside the bubble", () => {
  const { container } = render(
    <ChatMarkdown
      text={"| Skill | Level |\n| --- | --- |\n| React | Good |\n\n```\nnpm run dev\n```"}
    />,
  );
  expect(container.querySelector("table")?.parentElement?.className).toContain("overflow-x-auto");
  expect(container.querySelector("pre")?.className).toContain("overflow-x-auto");
});

test("tells the chat once the markdown is on screen, so it can scroll to it", () => {
  const onShown = vi.fn();
  render(<ChatMarkdown text={"Hello"} onShown={onShown} />);
  expect(onShown).toHaveBeenCalledTimes(1);
});
