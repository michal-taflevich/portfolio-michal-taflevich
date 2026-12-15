import SectionHeading from "@/components/SectionHeading";
import { projects } from "@/lib/projects";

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
        {projects.map(({ title, description, tech, repo, team, inDevelopment }) => (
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

              {/* mt-auto pushes the link to the bottom, so links line up across a row */}
              <a
                href={repo}
                target="_blank"
                rel="noopener noreferrer"
                className="underline-grow mt-auto self-start pt-3 pb-1 text-sm tracking-[0.1em] uppercase outline-none hover:text-accent focus-visible:text-accent"
              >
                View on GitHub
                <span
                  aria-hidden="true"
                  className="ms-1.5 inline-block transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
                {/* Screen readers hear which project and that a new tab opens */}
                <span className="sr-only">: {title} (opens in a new tab)</span>
              </a>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
