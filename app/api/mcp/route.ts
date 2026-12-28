import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import {
  MCP_APP_MIME_TYPE,
  PROJECT_CARDS_CSP,
  PROJECT_CARDS_URI,
  projectCardsHtml,
} from "@/lib/mcp/project-cards";
import { isMcpRequestAllowed } from "@/lib/mcp/rate-limit";
import { projects } from "@/lib/projects";

// The site's MCP server: lets AI apps (like Claude) ask the site for information.
// Anyone can call it without signing in, so every tool here must be read-only and
// return only public data.
const handler = createMcpHandler(
  (server) => {
    server.registerTool(
      "list_projects",
      {
        title: "List projects",
        // The AI model reads this text to decide when to use the tool.
        description:
          "Lists all the projects in Michal Taflevich's portfolio, with each project's title, " +
          "description, technologies, GitHub link, team, and whether it is still in development. " +
          "Use it to answer questions about what Michal has built or which technologies the " +
          "projects use. Takes no arguments.",
        // No input. Strict, so an unexpected argument gets an error instead of being ignored.
        inputSchema: z.strictObject({}, { error: explainInputError }),
        annotations: { readOnlyHint: true, openWorldHint: false },
        // Apps that support it show these cards too. The others use only the text below.
        _meta: { ui: { resourceUri: PROJECT_CARDS_URI } },
      },
      // Reads the same list the Projects section shows, so the two always match.
      () => ({ content: [{ type: "text", text: JSON.stringify(projects) }] }),
    );

    // The page with the project cards, which list_projects points to.
    server.registerResource(
      "project-cards",
      PROJECT_CARDS_URI,
      {
        title: "Project cards",
        description: "Michal Taflevich's projects as cards, shown with list_projects.",
        mimeType: MCP_APP_MIME_TYPE,
      },
      () => ({
        contents: [
          {
            uri: PROJECT_CARDS_URI,
            mimeType: MCP_APP_MIME_TYPE,
            text: projectCardsHtml(projects),
            _meta: { ui: { csp: PROJECT_CARDS_CSP, prefersBorder: false } },
          },
        ],
      }),
    );
  },
  {
    serverInfo: { name: "michal-taflevich-portfolio", version: "1.0.0" },
    // No subscriptions: the tools never change while the site runs, and an open stream would let
    // any visitor keep the server busy.
    maxSubscriptions: 0,
  },
);

// Says how to fix the call, so the model can try again.
function explainInputError(issue: { code?: string }) {
  return issue.code === "unrecognized_keys"
    ? "list_projects takes no arguments. Call it again with an empty object: {}"
    : undefined;
}

// Every MCP message arrives as a POST. The limit is checked before the message is read.
export async function POST(request: Request) {
  if (!(await isMcpRequestAllowed(request))) {
    return Response.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32000, message: "Too many requests - try again in a minute" },
      },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }
  return handler(request);
}

export { handler as GET };
