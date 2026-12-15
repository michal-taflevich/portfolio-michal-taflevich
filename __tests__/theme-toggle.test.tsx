import { afterEach, beforeEach, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import ThemeToggle from "../components/ThemeToggle";
import { THEME_STORAGE_KEY, themeInitScript } from "../lib/theme";

const html = document.documentElement;

beforeEach(() => {
  // Start every test in dark mode, with nothing saved.
  html.classList.add("dark");
  localStorage.clear();
});

afterEach(() => {
  cleanup();
});

test("renders an accessible toggle button", () => {
  render(<ThemeToggle />);
  expect(screen.getByRole("button", { name: "Toggle dark mode" })).toBeDefined();
});

test("clicking switches to light and saves the choice", () => {
  render(<ThemeToggle />);
  fireEvent.click(screen.getByRole("button", { name: "Toggle dark mode" }));

  expect(html.classList.contains("dark")).toBe(false);
  expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
});

test("clicking twice switches back to dark", () => {
  render(<ThemeToggle />);
  const button = screen.getByRole("button", { name: "Toggle dark mode" });
  fireEvent.click(button);
  fireEvent.click(button);

  expect(html.classList.contains("dark")).toBe(true);
  expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
});

test("the startup script applies a saved light choice", () => {
  localStorage.setItem(THEME_STORAGE_KEY, "light");
  new Function(themeInitScript)();
  expect(html.classList.contains("dark")).toBe(false);
});

test("the startup script applies a saved dark choice", () => {
  html.classList.remove("dark");
  localStorage.setItem(THEME_STORAGE_KEY, "dark");
  new Function(themeInitScript)();
  expect(html.classList.contains("dark")).toBe(true);
});

test("the startup script keeps light (the default) when nothing is saved", () => {
  html.classList.remove("dark");
  new Function(themeInitScript)();
  expect(html.classList.contains("dark")).toBe(false);
});

test("the startup script changes nothing when nothing is saved", () => {
  new Function(themeInitScript)();
  expect(html.classList.contains("dark")).toBe(true);
});
