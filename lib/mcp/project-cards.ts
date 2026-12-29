import { cardPageHtml, escapeHtml, tagList } from "@/lib/mcp/card-page";
import type { Project } from "@/lib/projects";

// The project cards that AI apps show when they call list_projects.
// The page's address. AI apps may keep a copy of the page, so change the version when the
// page's styles or script change. New content doesn't need it: it comes with every answer.
export const PROJECT_CARDS_URI = "ui://portfolio/project-cards-v2.html";

function link(url: string, text: string, name: string) {
  return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" aria-label="${text}: ${name}">${text} <span aria-hidden="true">→</span></a>`;
}

function card({ title, description, tech, repo, site, demo, video, team, inDevelopment }: Project) {
  const name = escapeHtml(title);
  return `<article>
${inDevelopment ? `<span class="badge">In development</span>` : ""}
<h2>${name}</h2>
${team ? `<p class="team">${escapeHtml(team)}</p>` : ""}
<p class="description">${escapeHtml(description)}</p>
${tagList("Technologies", tech)}
<p class="links">
${site ? link(site, "Visit the site", name) : ""}
${demo ? link(demo, "Try the demo", name) : ""}
${video ? link(video, "Watch the video", name) : ""}
${link(repo, "View on GitHub", name)}
</p>
</article>`;
}

// Only the cards, without the page around them.
export function projectCards(projects: Project[]) {
  return projects.map(card).join("\n");
}

export function projectCardsHtml(projects: Project[]) {
  return cardPageHtml("Michal Taflevich's projects", projectCards(projects));
}
