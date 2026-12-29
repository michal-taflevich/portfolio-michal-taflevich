// The page that AI apps show inside the conversation when they call one of the site's tools.
// The app puts the page in a closed frame, so it can't use the site's components or CSS:
// everything it needs is in here. Docs: https://modelcontextprotocol.io/extensions/apps

// The type that tells the AI app "this is a page to show", not just a file.
export const MCP_APP_MIME_TYPE = "text/html;profile=mcp-app";

// Outside addresses the page may load from. Only the site's two fonts, from Google Fonts.
export const CARD_PAGE_CSP = {
  resourceDomains: ["https://fonts.googleapis.com", "https://fonts.gstatic.com"],
};

const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Jost:wght@300;400&display=swap";

// The colors are the site's (app/globals.css), as light-dark(light mode, dark mode).
const styles = `
:root {
  color-scheme: light dark;
  --page: light-dark(#fbf8f6, #1c1819);
  --ink: light-dark(#2b2626, #f3ecea);
  --body: light-dark(#4a4343, #cfc5c4);
  --muted: light-dark(#6e6464, #a89d9c);
  --accent: light-dark(#9c5662, #e0aeb6);
  --card: light-dark(#ffffff, #252021);
  --card-line: light-dark(#eee2e1, #3a3033);
  --pill: light-dark(#f7eeee, #2c2426);
  --pill-line: light-dark(#ebd5d8, #4a3b3e);
  --pill-text: light-dark(#5e4a4d, #e3d6d6);
  --badge: light-dark(#f4e3e5, #3a2a2e);
  --badge-text: light-dark(#87424f, #f0c6cc);
}
* { box-sizing: border-box; margin: 0; }
body {
  padding: 16px;
  background: var(--page);
  color: var(--ink);
  font: 300 15px/1.6 Jost, system-ui, sans-serif;
}
main { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); gap: 14px; }
article {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  padding: 22px;
  border: 1px solid var(--card-line);
  border-radius: 16px;
  background: var(--card);
  transition: border-color 0.3s;
}
article:hover { border-color: #c98a95; }
h3 {
  margin: 8px 0 -4px;
  color: var(--accent);
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
h2 { font: 600 25px/1.15 "Cormorant Garamond", Georgia, serif; }
.badge {
  padding: 3px 11px;
  border-radius: 99px;
  background: var(--badge);
  color: var(--badge-text);
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.team { color: var(--muted); font-size: 13px; font-weight: 400; }
.description { color: var(--body); }
ul { display: flex; flex-wrap: wrap; gap: 6px; padding: 0; list-style: none; }
li {
  padding: 2px 11px;
  border: 1px solid var(--pill-line);
  border-radius: 99px;
  background: var(--pill);
  color: var(--pill-text);
  font-size: 12px;
  font-weight: 400;
}
.links { display: flex; flex-wrap: wrap; gap: 0 20px; margin-top: auto; padding-top: 6px; }
a {
  color: var(--ink);
  font-size: 13px;
  font-weight: 400;
  letter-spacing: 0.1em;
  text-decoration: none;
  text-transform: uppercase;
}
a:hover, a:focus-visible { color: var(--accent); text-decoration: underline; text-underline-offset: 5px; }
`;

// The key of the up-to-date cards inside a tool's answer. AI apps may keep an old copy of the
// page, so every answer brings its own cards and the page shows those.
export const LIVE_CARDS_KEY = "portfolio/cards";

// Runs inside the frame and talks to the AI app with messages (JSON-RPC over postMessage).
const script = `
const app = window.parent;
const root = document.documentElement;
const send = (message) => app.postMessage({ jsonrpc: "2.0", ...message }, "*");
let connected = false;
let nextId = 2;

// Follow the app's light or dark mode.
function useTheme(context) {
  if (context?.theme === "light" || context?.theme === "dark") {
    root.style.colorScheme = context.theme;
  }
}

// Replace the cards that came with the page, which may be old, with the ones in the answer.
function showLiveCards(cards) {
  if (typeof cards === "string") document.querySelector("main").innerHTML = cards;
}

// Tell the app how tall the cards are, so the frame fits them.
function reportHeight() {
  const height = Math.ceil(root.getBoundingClientRect().height);
  send({ method: "ui/notifications/size-changed", params: { height } });
}

window.addEventListener("message", ({ source, data }) => {
  // Listen only to the app that shows the cards.
  if (source !== app || data?.jsonrpc !== "2.0") return;

  if (data.id === 1 && data.result && !connected) {
    connected = true;
    useTheme(data.result.hostContext);
    send({ method: "ui/notifications/initialized" });
    new ResizeObserver(reportHeight).observe(root);
  } else if (data.method === "ui/notifications/host-context-changed") {
    useTheme(data.params);
  } else if (data.method === "ui/notifications/tool-result") {
    showLiveCards(data.params?._meta?.["${LIVE_CARDS_KEY}"]);
  } else if (data.method === "ui/resource-teardown") {
    send({ id: data.id, result: {} });
  }
});

// The frame can't open links by itself, so ask the app to do it.
document.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || !connected) return;
  event.preventDefault();
  send({ id: nextId++, method: "ui/open-link", params: { url: link.href } });
});

send({
  id: 1,
  method: "ui/initialize",
  params: {
    protocolVersion: "2026-01-26",
    appInfo: { name: "portfolio-cards", version: "1.0.0" },
    appCapabilities: {},
  },
});
`;

// Makes text safe to put in HTML, so it is always shown as text and never runs as code.
export function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// A row of small rounded tags. The label is read by screen readers.
export function tagList(label: string, items: string[]) {
  const tags = items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  return `<ul aria-label="${escapeHtml(label)}">${tags}</ul>`;
}

// Puts cards (ready, safe HTML) in a full page.
export function cardPageHtml(title: string, cards: string) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<link rel="stylesheet" href="${escapeHtml(FONTS_URL)}">
<style>${styles}</style>
</head>
<body>
<main>${cards}</main>
<script>${script}</script>
</body>
</html>`;
}
