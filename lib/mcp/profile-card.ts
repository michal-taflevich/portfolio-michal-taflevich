import { profile } from "@/lib/chat/profile";
import { cardPageHtml, escapeHtml, tagList } from "@/lib/mcp/card-page";

// The card that AI apps show when they call get_profile.
// The page's address. AI apps may keep a copy of the page, so change the version when the
// page's styles or script change. New content doesn't need it: it comes with every answer.
export const PROFILE_CARD_URI = "ui://portfolio/profile-card-v2.html";

// Only what get_profile may return. Each field is picked by name, because the full profile also
// has things this tool must not return, such as jobs and military service.
export const publicProfile = {
  name: profile.name,
  title: profile.title,
  location: profile.location,
  about: profile.about,
  languages: profile.languages,
  strengths: profile.strengths,
  interests: profile.interests,
  lookingFor: profile.lookingFor,
};

// Only the card, without the page around it.
export function profileCard(facts: typeof publicProfile) {
  return `<article>
<h2>${escapeHtml(facts.name)}</h2>
<p class="team">${escapeHtml(facts.title)} · ${escapeHtml(facts.location)}</p>
<p class="description">${escapeHtml(facts.about)}</p>
<h3>Looking for</h3>
<p class="description">${escapeHtml(facts.lookingFor)}</p>
<h3>Interests</h3>
<p class="description">${escapeHtml(facts.interests)}</p>
<h3>Strengths</h3>
${tagList("Strengths", facts.strengths)}
<h3>Languages</h3>
${tagList("Languages", facts.languages)}
</article>`;
}

export function profileCardHtml(facts: typeof publicProfile) {
  return cardPageHtml("About Michal Taflevich", profileCard(facts));
}
