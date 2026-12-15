import { afterEach, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Skills, { skills } from "../components/Skills";

afterEach(() => {
  cleanup();
});

test("renders the Skills heading", () => {
  render(<Skills />);
  expect(screen.getByRole("heading", { level: 2, name: "Skills & tools" })).toBeDefined();
});

test("renders all 12 skills with their names", () => {
  render(<Skills />);
  expect(screen.getAllByRole("listitem")).toHaveLength(12);
  for (const { name } of skills) {
    expect(screen.getByText(name)).toBeDefined();
  }
});
