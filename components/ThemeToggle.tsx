"use client";

import { BsMoonFill, BsSunFill } from "react-icons/bs";
import { toggleTheme } from "@/lib/theme";

export default function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      // absolute (not fixed): sits at the top of the page and scrolls away with it,
      // so it never covers text. Solid background + shadow keep it visible on any color.
      className="absolute top-4 right-4 z-10 rounded-full bg-zinc-200 p-3 text-zinc-800 shadow-md transition-colors hover:bg-zinc-300 focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:outline-none dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
    >
      {/* Both icons are always rendered; CSS shows the right one.
          In dark mode: sun ("switch to light"). In light mode: moon ("switch to dark"). */}
      <BsSunFill aria-hidden="true" className="hidden size-5 dark:block" />
      <BsMoonFill aria-hidden="true" className="block size-5 dark:hidden" />
    </button>
  );
}
