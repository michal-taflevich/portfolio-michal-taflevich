import { afterEach, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Home from "../app/page";

afterEach(() => {
  cleanup();
});

test("renders the name as the main heading", () => {
  render(<Home />);
  expect(screen.getByRole("heading", { level: 1, name: "Michal Taflevich" })).toBeDefined();
});

test("renders the title", () => {
  render(<Home />);
  expect(screen.getByText("Computer Science Student")).toBeDefined();
});

test("shows the photo with a description", () => {
  render(<Home />);
  expect(screen.getByRole("img", { name: "Michal Taflevich" })).toBeDefined();
});

test("renders the About Me section", () => {
  render(<Home />);
  expect(screen.getByRole("heading", { level: 2, name: "About me" })).toBeDefined();
  expect(screen.getByText(/Computer Science student at HIT/)).toBeDefined();
});

test("has the section ids the navbar links point to", () => {
  const { container } = render(<Home />);
  for (const id of ["home", "about", "skills", "projects", "ask-your-ai", "contact"]) {
    expect(container.querySelector(`#${id}`)).not.toBeNull();
  }
});
