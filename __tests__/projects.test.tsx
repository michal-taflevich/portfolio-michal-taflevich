import { afterEach, expect, test } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import Projects from "../components/Projects";
import { projects } from "../lib/projects";

afterEach(() => {
  cleanup();
});

test("renders the Projects heading", () => {
  render(<Projects />);
  expect(screen.getByRole("heading", { level: 2, name: "Projects" })).toBeDefined();
});

test("renders a card for every project, with its title", () => {
  render(<Projects />);
  expect(screen.getAllByRole("article")).toHaveLength(projects.length);
  for (const { title } of projects) {
    expect(screen.getByRole("heading", { level: 3, name: title })).toBeDefined();
  }
});

test("each card lists its technologies", () => {
  render(<Projects />);
  const cards = screen.getAllByRole("article");
  projects.forEach(({ tech }, i) => {
    const list = within(cards[i]).getByRole("list", { name: "Technologies" });
    expect(
      within(list)
        .getAllByRole("listitem")
        .map((li) => li.textContent),
    ).toEqual(tech);
  });
});

test("each card links to its GitHub repository in a new, safe tab", () => {
  render(<Projects />);
  const cards = screen.getAllByRole("article");
  projects.forEach(({ title, repo }, i) => {
    const link = within(cards[i]).getByRole("link", {
      name: new RegExp(`View on GitHub: ${title}`),
    });
    expect(link.getAttribute("href")).toBe(repo);
    expect(repo).toMatch(/^https:\/\/github\.com\//);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });
});

test("only projects with a live site link to it, in a new, safe tab", () => {
  render(<Projects />);
  const cards = screen.getAllByRole("article");
  projects.forEach(({ title, site }, i) => {
    const link = within(cards[i]).queryByRole("link", {
      name: (name) => name.startsWith(`Visit the site: ${title}`),
    });
    expect(link?.getAttribute("href")).toBe(site);
    if (!link) return;
    expect(site).toMatch(/^https:\/\//);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });
});

test("only projects with a demo link to it, in a new, safe tab", () => {
  render(<Projects />);
  const cards = screen.getAllByRole("article");
  projects.forEach(({ title, demo }, i) => {
    const link = within(cards[i]).queryByRole("link", {
      name: new RegExp(`Try the demo: ${title}`),
    });
    expect(link?.getAttribute("href")).toBe(demo);
    if (!link) return;
    expect(demo).toMatch(/^https:\/\//);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });
});

test("only projects with a video link to it, in a new, safe tab", () => {
  render(<Projects />);
  const cards = screen.getAllByRole("article");
  projects.forEach(({ title, video }, i) => {
    const link = within(cards[i]).queryByRole("link", {
      name: (name) => name.startsWith(`Watch the video: ${title}`),
    });
    expect(link?.getAttribute("href")).toBe(video);
    if (!link) return;
    expect(video).toMatch(/^https:\/\//);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });
});

test("only projects still being built show the In development badge", () => {
  render(<Projects />);
  const cards = screen.getAllByRole("article");
  projects.forEach(({ inDevelopment }, i) => {
    expect(within(cards[i]).queryByText("In development") !== null).toBe(Boolean(inDevelopment));
  });
});
