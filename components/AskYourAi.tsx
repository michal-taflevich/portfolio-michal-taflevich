import CopyButton from "@/components/CopyButton";
import SectionHeading from "@/components/SectionHeading";

// The live address of the site's MCP server (app/api/mcp/route.ts).
export const MCP_URL = "https://portfolio-michal-taflevich.vercel.app/api/mcp";

// Tells visitors about the MCP server and how to connect their AI app to it.
export default function AskYourAi() {
  return (
    <section
      id="ask-your-ai"
      aria-labelledby="ask-your-ai-heading"
      className="w-full scroll-mt-28 bg-band px-6 pt-22 pb-24 sm:scroll-mt-24 sm:px-8"
    >
      <div className="mx-auto max-w-[820px] text-center">
        <SectionHeading id="ask-your-ai-heading">
          Ask your <em>AI</em>
        </SectionHeading>
        <p className="mx-auto mt-9 max-w-[640px] text-lg leading-[1.7] font-light text-body">
          I built an MCP server for this site, so AI assistants like Claude can look up my projects
          directly. Connect yours with this address:
        </p>

        <div className="mx-auto mt-9 flex max-w-[640px] flex-col items-center gap-4 rounded-2xl border border-card-line bg-card p-5 sm:flex-row sm:justify-between sm:ps-7">
          {/* select-all: one click selects the whole address */}
          <code className="min-w-0 text-sm break-all text-ink select-all">{MCP_URL}</code>
          <CopyButton text={MCP_URL} name="the server address" />
        </div>

        <p className="mx-auto mt-7 max-w-[640px] leading-[1.75] font-light text-body">
          In Claude, open{" "}
          <a
            href="https://claude.ai/customize/connectors"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Connectors (opens in a new tab)"
            className="text-accent underline underline-offset-4"
          >
            Connectors
          </a>
          , add a custom connector and paste the address. Then ask: &ldquo;Which of Michal&rsquo;s
          projects use Python?&rdquo;
        </p>
      </div>
    </section>
  );
}
