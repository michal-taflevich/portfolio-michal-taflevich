import { expect, test } from "vitest";
import { profileCardHtml, publicProfile } from "../lib/mcp/profile-card";
import { profile } from "../lib/chat/profile";

function parse(html: string) {
  return new DOMParser().parseFromString(html, "text/html");
}

test("the card shows every public fact", () => {
  const card = parse(profileCardHtml(publicProfile)).querySelector("article")!;

  expect(card.querySelector("h2")?.textContent).toBe(profile.name);
  for (const fact of Object.values(publicProfile).flat()) {
    expect(card.textContent).toContain(fact);
  }
});

test("the card doesn't show jobs or military service", () => {
  const text = parse(profileCardHtml(publicProfile)).querySelector("main")!.textContent;

  for (const job of profile.experience) {
    // The part before the first comma is the job's title.
    expect(text).not.toContain(job.split(",")[0]);
  }
});

test("profile text can't add HTML to the page", () => {
  const nasty = `"><img src=x onerror=alert(1)>`;
  const page = parse(
    profileCardHtml({
      name: nasty,
      title: nasty,
      location: nasty,
      about: nasty,
      languages: [nasty],
      strengths: [nasty],
      interests: nasty,
      lookingFor: nasty,
    }),
  );

  expect(page.querySelector("img")).toBeNull();
  expect(page.querySelector("h2")?.textContent).toBe(nasty);
});
