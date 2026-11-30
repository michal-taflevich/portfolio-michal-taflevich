import ThemeToggle from "@/components/ThemeToggle";

// To add a navbar item, add it here.
export const navItems = ["Home", "About", "Skills", "Projects", "Contact"];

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
          {/* Plain text for now; they become links in a later PR. */}
          {/* Text and gaps grow with the screen: tiny phones → regular phones → desktop */}
          <ul className="flex gap-1.5 text-[13px] font-medium min-[390px]:gap-3 min-[390px]:text-sm text-zinc-700 sm:gap-10 sm:text-base dark:text-zinc-200">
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
