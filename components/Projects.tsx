import type { ReactNode } from "react";
import SectionHeading from "@/components/SectionHeading";
import { projects } from "@/lib/projects";

// A link at the bottom of a card. It opens in a new tab.
function ProjectLink({
  href,
  project,
  children,
}: {
  href: string;
  project: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline-grow pt-3 pb-1 text-sm tracking-[0.1em] uppercase outline-none hover:text-accent focus-visible:text-accent"
    >
      {children}
      <span
        aria-hidden="true"
        className="ms-1.5 inline-block transition-transform duration-300 group-hover:translate-x-1"
      >
        →
      </span>
      {/* Screen readers hear which project and that a new tab opens */}
      <span className="sr-only">: {project} (opens in a new tab)</span>
    </a>
  );
}

export default function Projects() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="mx-auto w-full max-w-[1120px] scroll-mt-28 px-6 pt-26 pb-28 sm:scroll-mt-24 sm:px-8"
    >
      <SectionHeading id="projects-heading">Projects</SectionHeading>

      {/* 1 card per row on phones, 2 from md up. */}
      <ul className="mt-14 grid gap-7 md:grid-cols-2">
        {projects.map(
          ({ title, description, tech, repo, site, demo, video, team, inDevelopment }) => (
            <li key={title} className="flex">
              {/* On hover the card lifts a little and gets a soft rose border and glow. */}
              <article className="card-glow group flex w-full flex-col gap-3.5 rounded-2xl border border-card-line bg-card p-8 transition duration-300 hover:-translate-y-1.5 hover:border-card-hover motion-reduce:hover:translate-y-0 sm:p-10">
                {inDevelopment && (
                  <span className="self-start rounded-full bg-badge px-3 py-1 text-xs tracking-[0.08em] whitespace-nowrap text-badge-text uppercase">
                    In development
                  </span>
                )}
                <h3 className="font-serif text-[30px] leading-[1.15] font-semibold">{title}</h3>
                {team && <p className="text-sm text-muted">{team}</p>}

                <p className="leading-[1.75] font-light text-body">{description}</p>

                <ul aria-label="Technologies" className="mt-1 flex flex-wrap gap-2">
                  {tech.map((name) => (
                    <li
                      key={name}
                      className="rounded-full border border-pill-line bg-pill px-3 py-1 text-[13px] text-pill-text"
                    >
                      {name}
                    </li>
                  ))}
                </ul>

                {/* mt-auto pushes the links to the bottom, so they line up across a row */}
                <div className="mt-auto flex flex-wrap gap-x-7">
                  {site && (
                    <ProjectLink href={site} project={title}>
                      Visit the site
                    </ProjectLink>
                  )}
                  {demo && (
                    <ProjectLink href={demo} project={title}>
                      Try the demo
                    </ProjectLink>
                  )}
                  {video && (
                    <ProjectLink href={video} project={title}>
                      Watch the video
                    </ProjectLink>
                  )}
                  <ProjectLink href={repo} project={title}>
                    View on GitHub
                  </ProjectLink>
                </div>
              </article>
            </li>
          ),
        )}
      </ul>
    </section>
  );
}
