import { afterEach, expect, test } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import Navbar from "../components/Navbar";

afterEach(() => {
  cleanup();
});

test("renders a navigation area named Main", () => {
  render(<Navbar />);
  expect(screen.getByRole("navigation", { name: "Main" })).toBeDefined();
});

test("shows the 5 items in the right order", () => {
  render(<Navbar />);
  const nav = screen.getByRole("navigation", { name: "Main" });
  const items = within(nav)
    .getAllByRole("listitem")
    .map((li) => li.textContent);
  expect(items).toEqual(["About", "Skills", "Projects", "MCP", "Contact"]);
});

test("the name links to the top of the page", () => {
  render(<Navbar />);
  const header = screen.getByRole("banner");
  expect(within(header).getByRole("link", { name: "Michal T." }).getAttribute("href")).toBe(
    "#home",
  );
});

test("contains the theme toggle button", () => {
  render(<Navbar />);
  const header = screen.getByRole("banner");
  expect(within(header).getByRole("button", { name: "Toggle dark mode" })).toBeDefined();
});

test("every item links to its section", () => {
  render(<Navbar />);
  const nav = screen.getByRole("navigation", { name: "Main" });
  for (const [name, href] of [
    ["About", "#about"],
    ["Skills", "#skills"],
    ["Projects", "#projects"],
    ["MCP", "#ask-your-ai"],
    ["Contact", "#contact"],
  ]) {
    expect(within(nav).getByRole("link", { name }).getAttribute("href")).toBe(href);
  }
});
