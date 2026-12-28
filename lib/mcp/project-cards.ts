import { cardPageHtml, escapeHtml, tagList } from "@/lib/mcp/card-page";
import type { Project } from "@/lib/projects";

// The project cards that AI apps show when they call list_projects.
export const PROJECT_CARDS_URI = "ui://portfolio/project-cards.html";

function card({ title, description, tech, repo, team, inDevelopment }: Project) {
  const name = escapeHtml(title);
  return `<article>
${inDevelopment ? `<span class="badge">In development</span>` : ""}
<h2>${name}</h2>
${team ? `<p class="team">${escapeHtml(team)}</p>` : ""}
<p class="description">${escapeHtml(description)}</p>
${tagList("Technologies", tech)}
<a href="${escapeHtml(repo)}" target="_blank" rel="noopener noreferrer" aria-label="View on GitHub: ${name}">View on GitHub <span aria-hidden="true">→</span></a>
</article>`;
}

export function projectCardsHtml(projects: Project[]) {
  return cardPageHtml("Michal Taflevich's projects", projects.map(card));
}
