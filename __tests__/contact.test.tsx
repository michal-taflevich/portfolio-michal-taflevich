import { afterEach, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Contact from "../components/Contact";
import { profile } from "../lib/chat/profile";

afterEach(() => {
  cleanup();
});

test("renders the Contact heading", () => {
  render(<Contact />);
  expect(screen.getByRole("heading", { level: 2, name: "Contact me" })).toBeDefined();
});

test("the email link opens the mail app, in the same tab", () => {
  render(<Contact />);
  const link = screen.getByRole("link", { name: profile.email });
  expect(link.getAttribute("href")).toBe(`mailto:${profile.email}`);
  expect(link.getAttribute("target")).toBeNull();
});

test("LinkedIn and GitHub open the profile's pages in a new, safe tab", () => {
  render(<Contact />);
  for (const [name, href] of [
    ["LinkedIn", profile.linkedin],
    ["GitHub", profile.github],
  ]) {
    const link = screen.getByRole("link", { name: `${name} (opens in a new tab)` });
    expect(link.getAttribute("href")).toBe(href);
    expect(href).toMatch(/^https:\/\//);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  }
});
