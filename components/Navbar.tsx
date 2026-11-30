import ThemeToggle from "@/components/ThemeToggle";

// To add a navbar item, add it here.
export const navItems = ["Home", "About", "Skills", "Projects", "Contact"];

export default function Navbar() {
  return (
    // sticky top-0: stays at the top of the screen while scrolling.
    // Solid background so page text scrolling underneath doesn't mix with it.
    <header className="sticky top-0 z-20 border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-black">
      <div className="relative flex h-16 items-center justify-center px-4">
        <nav aria-label="Main">
          {/* Plain text for now; they become links in a later PR. */}
          <ul className="flex gap-4 text-sm font-medium text-zinc-700 sm:gap-10 sm:text-base dark:text-zinc-200">
            {navItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </nav>

        {/* The theme toggle sits at the right end of the bar. */}
        <div className="absolute right-4">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
