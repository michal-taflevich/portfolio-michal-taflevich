import ThemeToggle from "@/components/ThemeToggle";

type NavItem = {
  label: string;
  // The id of the section to scroll to. No href = the section doesn't exist yet (plain text).
  href?: string;
};

// To add a navbar item, add it here. When a new section is built, give its item an href.
export const navItems: NavItem[] = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Contact" },
];

export default function Navbar() {
  return (
    // sticky top-0: stays at the top of the screen while scrolling.
    // Solid background so page text scrolling underneath doesn't mix with it.
    <header className="sticky top-0 z-20 font-sans border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-black">
      {/* 3 columns: [empty | items | toggle]. The side columns have the same width,
          so the items are exactly centered and never touch the toggle.
          On very small phones (under 390px) the empty column is dropped to make room. */}
      <div className="grid h-16 grid-cols-[1fr_2.5rem] items-center min-[390px]:grid-cols-[2.5rem_1fr_2.5rem] px-3 sm:px-4">
        <div aria-hidden="true" className="hidden min-[390px]:block" />

        <nav aria-label="Main" className="justify-self-center">
          {/* Text and gaps grow with the screen: tiny phones → regular phones → desktop */}
          <ul className="flex gap-1.5 text-[13px] font-medium min-[390px]:gap-3 min-[390px]:text-sm text-zinc-700 sm:gap-10 sm:text-base dark:text-zinc-200">
            {navItems.map(({ label, href }) => (
              <li key={label}>
                {href ? (
                  <a
                    href={href}
                    className="underline-offset-8 transition-colors hover:text-black hover:underline dark:hover:text-white"
                  >
                    {label}
                  </a>
                ) : (
                  label
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="justify-self-end">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
