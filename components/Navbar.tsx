import ThemeToggle from "@/components/ThemeToggle";

// To add a navbar item, add it here.
export const navItems = ["Home", "About", "Skills", "Projects", "Contact"];

export default function Navbar() {
  return (
    // sticky top-0: stays at the top of the screen while scrolling.
    // Solid background so page text scrolling underneath doesn't mix with it.
    <header className="sticky top-0 z-20 border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-black">
      {/* 3 columns: [empty | items | toggle]. The side columns have the same width,
          so the items are exactly centered and never touch the toggle. */}
      <div className="grid h-16 grid-cols-[2.5rem_1fr_2.5rem] items-center px-4">
        <div aria-hidden="true" />

        <nav aria-label="Main" className="justify-self-center">
          {/* Plain text for now; they become links in a later PR. */}
          <ul className="flex gap-3 text-sm font-medium text-zinc-700 sm:gap-10 sm:text-base dark:text-zinc-200">
            {navItems.map((item) => (
              <li key={item}>{item}</li>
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
