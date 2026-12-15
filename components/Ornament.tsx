// A small flower between two thin lines: the site's decorative divider.
// `lineClassName` sets the color of the lines (the flower uses the text color).
export default function Ornament({
  className = "",
  lineClassName = "bg-frame",
  lineWidth = "w-12",
}: {
  className?: string;
  lineClassName?: string;
  lineWidth?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3.5 text-ornament ${className}`}
    >
      <span className={`h-px ${lineWidth} ${lineClassName}`} />
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      >
        <path d="M12 3c2 4 2 6 0 9-2-3-2-5 0-9zM12 21c-2-4-2-6 0-9 2 3 2 5 0 9zM3 12c4-2 6-2 9 0-3 2-5 2-9 0zM21 12c-4 2-6 2-9 0 3-2 5-2 9 0z" />
      </svg>
      <span className={`h-px ${lineWidth} ${lineClassName}`} />
    </div>
  );
}
