import { afterEach, expect, test, vi } from "vitest";
import { LIVE_CARDS_KEY } from "../lib/mcp/card-page";
import { projectCards, projectCardsHtml } from "../lib/mcp/project-cards";
import { projects } from "../lib/projects";

afterEach(() => {
  document.body.innerHTML = "";
});

function parse(html: string) {
  return new DOMParser().parseFromString(html, "text/html");
}

test("shows a card for every project, with the same facts as the site", () => {
  const cards = parse(projectCardsHtml(projects)).querySelectorAll("article");

  expect(cards).toHaveLength(projects.length);
  projects.forEach(
    ({ title, description, tech, repo, site, demo, video, team, inDevelopment }, i) => {
      const card = cards[i];
      expect(card.querySelector("h2")?.textContent).toBe(title);
      expect(card.querySelector(".description")?.textContent).toBe(description);
      expect(card.querySelector(".team")?.textContent).toBe(team);
      expect([...card.querySelectorAll("li")].map((li) => li.textContent)).toEqual(tech);
      expect([...card.querySelectorAll("a")].map((a) => a.getAttribute("href"))).toEqual(
        [site, demo, video, repo].filter(Boolean),
      );
      expect(card.querySelector(".badge") !== null).toBe(Boolean(inDevelopment));
    },
  );
});

test("project text can't add HTML to the page", () => {
  const nasty = `"><img src=x onerror=alert(1)>`;
  const page = parse(
    projectCardsHtml([
      {
        title: nasty,
        description: nasty,
        tech: [nasty],
        repo: nasty,
        site: nasty,
        demo: nasty,
        video: nasty,
        team: nasty,
      },
    ]),
  );

  expect(page.querySelector("img")).toBeNull();
  expect(page.querySelector("h2")?.textContent).toBe(nasty);
  expect(page.querySelector("a")?.getAttribute("href")).toBe(nasty);
});

// Opens the cards in a frame, the way an AI app does, and records the messages they send.
function openCards() {
  const frame = document.body.appendChild(document.createElement("iframe"));
  const view = frame.contentWindow as Window & typeof globalThis;
  const page = view.document;
  page.documentElement.innerHTML = parse(projectCardsHtml(projects)).documentElement.innerHTML;

  const sent = vi.fn();
  const app = { postMessage: sent };
  const listeners: ((event: object) => void)[] = [];
  const fakeWindow = {
    parent: app,
    addEventListener: (_type: string, listener: (event: object) => void) =>
      listeners.push(listener),
  };
  const script = page.querySelector("script")!.textContent!;
  new Function("window", "document", "ResizeObserver", script)(
    fakeWindow,
    page,
    class {
      constructor(private onResize: () => void) {}
      observe() {
        this.onResize();
      }
    },
  );

  return {
    page,
    messages: () => sent.mock.calls.map(([message]) => message),
    receive: (data: unknown, source: unknown = app) =>
      listeners.forEach((listener) => listener({ source, data })),
  };
}

const connected = { jsonrpc: "2.0", id: 1, result: { hostContext: { theme: "dark" } } };

test("connects to the AI app, then follows its theme and reports the height", () => {
  const { page, messages, receive } = openCards();
  expect(messages()).toHaveLength(1);
  expect(messages()[0]).toMatchObject({ id: 1, method: "ui/initialize" });

  receive(connected);
  expect(page.documentElement.style.colorScheme).toBe("dark");
  expect(messages().map(({ method }) => method)).toEqual([
    "ui/initialize",
    "ui/notifications/initialized",
    "ui/notifications/size-changed",
  ]);

  receive({
    jsonrpc: "2.0",
    method: "ui/notifications/host-context-changed",
    params: { theme: "light" },
  });
  expect(page.documentElement.style.colorScheme).toBe("light");
});

test("ignores messages that don't come from the AI app", () => {
  const { page, messages, receive } = openCards();

  receive(connected, {});
  expect(page.documentElement.style.colorScheme).toBe("");
  expect(messages()).toHaveLength(1);
});

test("a click on a GitHub link asks the AI app to open it", () => {
  const { page, messages, receive } = openCards();
  receive(connected);

  page.querySelector("a")!.click();
  expect(messages().at(-1)).toMatchObject({
    method: "ui/open-link",
    params: { url: projects[0].repo },
  });
});

test("replaces old cards with the ones in the tool's answer", () => {
  const { page, receive } = openCards();
  receive(connected);

  const updated = [{ ...projects[0], title: "A new project" }];
  receive({
    jsonrpc: "2.0",
    method: "ui/notifications/tool-result",
    params: { content: [], _meta: { [LIVE_CARDS_KEY]: projectCards(updated) } },
  });
  expect([...page.querySelectorAll("h2")].map((h2) => h2.textContent)).toEqual(["A new project"]);
});

test("keeps the page's own cards when the answer comes without cards", () => {
  const { page, receive } = openCards();
  receive(connected);

  receive({ jsonrpc: "2.0", method: "ui/notifications/tool-result", params: { content: [] } });
  expect(page.querySelectorAll("article")).toHaveLength(projects.length);
});

test("answers when the AI app closes the cards", () => {
  const { messages, receive } = openCards();
  receive(connected);

  receive({ jsonrpc: "2.0", id: 7, method: "ui/resource-teardown", params: {} });
  expect(messages().at(-1)).toEqual({ jsonrpc: "2.0", id: 7, result: {} });
});
