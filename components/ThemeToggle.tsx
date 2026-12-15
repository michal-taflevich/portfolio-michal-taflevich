"use client";

import { LuMoon, LuSun } from "react-icons/lu";
import { toggleTheme } from "@/lib/theme";

export default function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      // Position is set by the parent (the Navbar), not here.
      className="flex size-11 items-center justify-center rounded-full border border-line text-ink transition duration-500 hover:-rotate-[25deg] hover:border-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none motion-reduce:hover:rotate-0"
    >
      {/* Both icons are always rendered; CSS shows the right one.
          In dark mode: sun ("switch to light"). In light mode: moon ("switch to dark"). */}
      <LuSun aria-hidden="true" className="hidden size-[18px] dark:block" />
      <LuMoon aria-hidden="true" className="block size-[18px] dark:hidden" />
    </button>
  );
}
