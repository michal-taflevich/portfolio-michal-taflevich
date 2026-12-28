import ThemeToggle from "@/components/ThemeToggle";

type NavItem = {
  label: string;
  // The id of the section to scroll to.
  href: string;
};

// To add a navbar item, add it here with the id of its section.
// The name on the left ("Michal T.") links to the top of the page.
export const navItems: NavItem[] = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "MCP", href: "#ask-your-ai" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  return (
    // sticky top-0: stays at the top of the screen while scrolling.
    // Solid background so page text scrolling underneath doesn't mix with it.
    <header className="sticky top-0 z-20 border-b border-line/60 bg-page">
      {/* Phones: name and toggle on the first row, the links on a second row.
          From sm up: everything on one row. */}
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-x-4 gap-y-2 md:gap-x-9 px-5 py-3 sm:px-8 sm:py-5">
        <a href="#home" className="font-serif text-[26px] font-semibold tracking-wide">
          Michal <em className="text-accent">T.</em>
        </a>

        <nav aria-label="Main" className="order-3 w-full sm:order-2 sm:ms-auto sm:w-auto">
          <ul className="flex justify-between text-xs tracking-[0.08em] uppercase min-[360px]:tracking-[0.15em] min-[390px]:text-[13px] sm:justify-end sm:gap-5 md:gap-9 sm:text-sm sm:tracking-[0.14em]">
            {navItems.map(({ label, href }) => (
              <li key={label}>
                <a href={href} className="underline-grow inline-block py-2 hover:text-accent">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="order-2 sm:order-3">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
