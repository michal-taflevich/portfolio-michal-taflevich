import { cardPageHtml, escapeHtml, tagList } from "@/lib/mcp/card-page";
import type { Project } from "@/lib/projects";

// The project cards that AI apps show when they call list_projects.
export const PROJECT_CARDS_URI = "ui://portfolio/project-cards.html";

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

export function projectCardsHtml(projects: Project[]) {
  return cardPageHtml("Michal Taflevich's projects", projects.map(card));
}
