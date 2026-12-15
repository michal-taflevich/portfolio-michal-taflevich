import { FaGithub } from "react-icons/fa6";
import { projects } from "@/lib/projects";

export default function Projects() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="scroll-mt-20 mt-16 w-full max-w-4xl"
    >
      <h2
        id="projects-heading"
        className="text-center text-2xl font-semibold tracking-tight text-black dark:text-zinc-50"
      >
        Projects
      </h2>

      {/* 1 card per row on phones, 2 from sm up. justify-center keeps an odd last card centered.
          The width is half the row minus half the gap (gap-6 = 1.5rem). */}
      <ul className="mt-12 flex flex-wrap justify-center gap-6">
        {projects.map(({ title, description, tech, repo, team, inDevelopment }) => (
          <li key={title} className="flex w-full sm:w-[calc(50%-0.75rem)]">
            <article className="flex w-full flex-col rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="text-lg font-semibold text-black dark:text-zinc-50">{title}</h3>
                {inDevelopment && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                    In development
                  </span>
                )}
              </div>
              {team && <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{team}</p>}

              <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                {description}
              </p>

              <ul aria-label="Technologies" className="mt-4 flex flex-wrap gap-2">
                {tech.map((name) => (
                  <li
                    key={name}
                    className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                  >
                    {name}
                  </li>
                ))}
              </ul>

              {/* mt-auto pushes the link to the bottom, so links line up across a row */}
              <div className="mt-auto pt-5">
                <a
                  href={repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-zinc-800 underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-100"
                >
                  <FaGithub aria-hidden="true" className="size-4" />
                  View on GitHub
                  {/* Screen readers hear which project and that a new tab opens */}
                  <span className="sr-only">: {title} (opens in a new tab)</span>
                </a>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
