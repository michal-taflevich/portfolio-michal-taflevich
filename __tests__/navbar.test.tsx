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
  expect(items).toEqual(["Home", "About", "Skills", "Projects", "Contact"]);
});

test("contains the theme toggle button", () => {
  render(<Navbar />);
  const header = screen.getByRole("banner");
  expect(within(header).getByRole("button", { name: "Toggle dark mode" })).toBeDefined();
});

test("Home, About, Skills and Projects link to their sections", () => {
  render(<Navbar />);
  const nav = screen.getByRole("navigation", { name: "Main" });
  expect(within(nav).getByRole("link", { name: "Home" }).getAttribute("href")).toBe("#home");
  expect(within(nav).getByRole("link", { name: "About" }).getAttribute("href")).toBe("#about");
  expect(within(nav).getByRole("link", { name: "Skills" }).getAttribute("href")).toBe("#skills");
  expect(within(nav).getByRole("link", { name: "Projects" }).getAttribute("href")).toBe(
    "#projects",
  );
});

test("Contact is not a link yet", () => {
  render(<Navbar />);
  const nav = screen.getByRole("navigation", { name: "Main" });
  expect(within(nav).queryByRole("link", { name: "Contact" })).toBeNull();
});
