import SectionHeading from "@/components/SectionHeading";
import { profile } from "@/lib/chat/profile";

type ContactLink = {
  label: string;
  href: string;
  // true = another website: opens in a new tab. The email opens the visitor's mail app instead.
  external: boolean;
};

// The links come from the profile, so the site and the chat always share the same details.
export const contactLinks: ContactLink[] = [
  { label: profile.email, href: `mailto:${profile.email}`, external: false },
  { label: "LinkedIn", href: profile.linkedin, external: true },
  { label: "GitHub", href: profile.github, external: true },
];

export default function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="w-full scroll-mt-28 border-t border-transparent bg-contact text-contact-text sm:scroll-mt-24 dark:border-card-line"
    >
      <div className="mx-auto max-w-[820px] px-6 pt-26 pb-28 text-center sm:px-8">
        <SectionHeading
          id="contact-heading"
          lineClassName="bg-contact-line"
          emClassName="[&_em]:text-contact-accent"
        >
          Contact <em>me</em>
        </SectionHeading>
        <p className="mt-7 text-lg leading-[1.7] font-light text-contact-body">
          I am looking for a student developer position in Backend or Full Stack.
          <br />
          Feel free to reach out!
        </p>

        <ul className="mt-11 flex flex-wrap justify-center gap-3.5">
          {contactLinks.map(({ label, href, external }, i) => (
            <li key={href}>
              <a
                href={href}
                // Screen readers hear the label and that a new tab opens.
                {...(external && {
                  target: "_blank",
                  rel: "noopener noreferrer",
                  "aria-label": `${label} (opens in a new tab)`,
                })}
                className={`inline-flex rounded-full px-7 py-[15px] text-[15px] outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-contact-accent ${
                  // The first link (the email) is filled; the others are outlined.
                  i === 0
                    ? "bg-contact-button text-contact-button-text"
                    : "border border-contact-text text-contact-text"
                }`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
