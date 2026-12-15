import type { IconType } from "react-icons";
import { FaEnvelope, FaGithub, FaLinkedin } from "react-icons/fa6";
import { profile } from "@/lib/chat/profile";

type ContactLink = {
  label: string;
  href: string;
  Icon: IconType;
  // true = another website: opens in a new tab. The email opens the visitor's mail app instead.
  external: boolean;
};

// The links come from the profile, so the site and the chat always share the same details.
export const contactLinks: ContactLink[] = [
  { label: profile.email, href: `mailto:${profile.email}`, Icon: FaEnvelope, external: false },
  { label: "LinkedIn", href: profile.linkedin, Icon: FaLinkedin, external: true },
  { label: "GitHub", href: profile.github, Icon: FaGithub, external: true },
];

export default function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 mt-16 w-full max-w-2xl text-center"
    >
      <h2
        id="contact-heading"
        className="text-2xl font-semibold tracking-tight text-black dark:text-zinc-50"
      >
        Contact
      </h2>
      <p className="mt-4 text-base leading-7 text-zinc-600 sm:text-lg dark:text-zinc-400">
        I am looking for a student developer position in Backend or Full Stack.
        <br />
        Feel free to reach out!
      </p>

      <ul className="mt-8 flex flex-wrap justify-center gap-4">
        {contactLinks.map(({ label, href, Icon, external }) => (
          <li key={href}>
            <a
              href={href}
              // Screen readers hear the label and that a new tab opens.
              {...(external && {
                target: "_blank",
                rel: "noopener noreferrer",
                "aria-label": `${label} (opens in a new tab)`,
              })}
              className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 outline-none transition-colors hover:border-zinc-400 hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-700 dark:text-zinc-100 dark:hover:border-zinc-500 dark:hover:bg-zinc-900"
            >
              <Icon aria-hidden="true" className="size-4" />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
