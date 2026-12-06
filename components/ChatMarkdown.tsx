import { useEffect, type ReactNode } from "react";
import Markdown, { type Components } from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";

// Headings from the model are shown as bold lines, not real page headings.
const heading = ({ children }: { children?: ReactNode }) => (
  <p className="my-2 font-semibold first:mt-0 last:mb-0">{children}</p>
);

// How each markdown element looks inside an assistant's chat bubble.
const components: Components = {
  p: ({ children }) => <p className="my-2 first:mt-0 last:mb-0">{children}</p>,
  h1: heading,
  h2: heading,
  h3: heading,
  h4: heading,
  h5: heading,
  h6: heading,
  ul: ({ children }) => <ul className="my-2 list-disc space-y-1 ps-5">{children}</ul>,
  ol: ({ children }) => <ol className="my-2 list-decimal space-y-1 ps-5">{children}</ol>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  code: ({ children }) => (
    <code className="rounded bg-zinc-200 px-1 py-0.5 text-[0.85em] dark:bg-zinc-800">
      {children}
    </code>
  ),
  // Wide content scrolls inside the bubble instead of sticking out of it.
  pre: ({ children }) => (
    <pre className="my-2 overflow-x-auto rounded-lg bg-zinc-200 p-2 dark:bg-zinc-800 [&_code]:bg-transparent [&_code]:p-0">
      {children}
    </pre>
  ),
  table: ({ children }) => (
    <div className="my-2 overflow-x-auto">
      <table className="border-collapse text-start [&_td]:border [&_td]:border-zinc-300 [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_th]:border-zinc-300 [&_th]:px-2 [&_th]:py-1 dark:[&_td]:border-zinc-700 dark:[&_th]:border-zinc-700">
        {children}
      </table>
    </div>
  ),
  // Images are never loaded (that would contact another site); only their description is shown.
  img: ({ alt }) => (alt ? <span>{alt}</span> : null),
  // Secure web links (https://) open in a new tab that can't reach back into this page.
  // Email links and links within this page open normally.
  // Anything else is shown as plain text: an empty link or one missing "https://" would leave
  // the site and lose the conversation, and an http:// link is not secure.
  a: ({ href, children }) => {
    const external = /^https:\/\//i.test(href ?? "");
    if (!external && !/^(mailto:|#)/i.test(href ?? "")) {
      return <span>{children}</span>;
    }
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className="font-medium underline underline-offset-2"
      >
        {children}
      </a>
    );
  },
};

// Shows an answer from the model as markdown (bold, lists, links).
// Safe by default: HTML the model writes is not run, and links like `javascript:` are removed.
// `onShown` runs once the markdown is on screen, so the chat can scroll to it.
export default function ChatMarkdown({ text, onShown }: { text: string; onShown?: () => void }) {
  useEffect(() => {
    onShown?.();
  }, [onShown]);

  return (
    <Markdown remarkPlugins={[remarkGfm, remarkBreaks]} components={components}>
      {text}
    </Markdown>
  );
}
