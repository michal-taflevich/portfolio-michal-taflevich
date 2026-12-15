import type { ReactNode } from "react";
import Ornament from "@/components/Ornament";

// The large, centered title of a section, with the flower divider under it.
// Put the word to highlight in <em>: it is shown in italic rose.
export default function SectionHeading({
  id,
  children,
  className = "",
  lineClassName,
  emClassName = "[&_em]:text-accent",
}: {
  id: string;
  children: ReactNode;
  className?: string;
  lineClassName?: string;
  // The color of the highlighted word (on the dark Contact band it is lighter).
  emClassName?: string;
}) {
  return (
    <div className={className}>
      <h2
        id={id}
        className={`text-center font-serif text-5xl leading-[1.05] font-medium sm:text-[64px] ${emClassName}`}
      >
        {children}
      </h2>
      <Ornament className="mt-4" lineClassName={lineClassName} />
    </div>
  );
}
