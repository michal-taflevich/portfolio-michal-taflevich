"use client";

import { useEffect, useState } from "react";

const RESET_MS = 3_000;

type Result = "idle" | "copied" | "failed";

const labels: Record<Result, string> = {
  idle: "Copy",
  copied: "Copied!",
  // Some browsers block copying; the visitor can still select the text.
  failed: "Copy it by hand",
};

// Copies the text and says whether it worked.
export default function CopyButton({ text, name }: { text: string; name: string }) {
  const [result, setResult] = useState<Result>("idle");

  // After a moment, go back to "Copy".
  useEffect(() => {
    if (result === "idle") {
      return;
    }
    const timer = setTimeout(() => setResult("idle"), RESET_MS);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch {
      setResult("failed");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        // Screen readers also hear what is copied.
        aria-label={`${labels[result]} ${name}`}
        className="shrink-0 rounded-full bg-ink px-6 py-3 text-sm tracking-[0.1em] text-page uppercase outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card"
      >
        {labels[result]}
      </button>
      {/* Screen readers hear the result. */}
      <span role="status" className="sr-only">
        {result === "idle" ? "" : labels[result]}
      </span>
    </>
  );
}
