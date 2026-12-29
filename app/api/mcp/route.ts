import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { CARD_PAGE_CSP, LIVE_CARDS_KEY, MCP_APP_MIME_TYPE } from "@/lib/mcp/card-page";
import {
  PROFILE_CARD_URI,
  profileCard,
  profileCardHtml,
  publicProfile,
} from "@/lib/mcp/profile-card";
import { PROJECT_CARDS_URI, projectCards, projectCardsHtml } from "@/lib/mcp/project-cards";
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
          "description, technologies, GitHub link, site, demo or video link if there is one, team, " +
          "and whether it is still in development. Use it to answer questions about what Michal has built or " +
          "which technologies the projects use. Takes no arguments.",
        // No input. Strict, so an unexpected argument gets an error instead of being ignored.
        inputSchema: z.strictObject({}, { error: explainInputError("list_projects") }),
        annotations: { readOnlyHint: true, openWorldHint: false },
        // Apps that support it show these cards too. The others use only the text below.
        _meta: { ui: { resourceUri: PROJECT_CARDS_URI } },
      },
      // Reads the same list the Projects section shows, so the two always match.
      () => answerWithCards(projects, projectCards(projects)),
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
            _meta: { ui: { csp: CARD_PAGE_CSP, prefersBorder: false } },
          },
        ],
      }),
    );

    server.registerTool(
      "get_profile",
      {
        title: "Get profile",
        description:
          "Returns who Michal Taflevich is: name, title, location, a short introduction, spoken " +
          "languages, strengths, interests, and the kind of job Michal is looking for. Use it to " +
          "answer general questions about Michal, or whether Michal fits a position. For " +
          "Michal's projects, use list_projects. Takes no arguments.",
        inputSchema: z.strictObject({}, { error: explainInputError("get_profile") }),
        annotations: { readOnlyHint: true, openWorldHint: false },
        _meta: { ui: { resourceUri: PROFILE_CARD_URI } },
      },
      () => answerWithCards(publicProfile, profileCard(publicProfile)),
    );

    // The page with the profile card, which get_profile points to.
    server.registerResource(
      "profile-card",
      PROFILE_CARD_URI,
      {
        title: "Profile card",
        description: "Who Michal Taflevich is, as a card, shown with get_profile.",
        mimeType: MCP_APP_MIME_TYPE,
      },
      () => ({
        contents: [
          {
            uri: PROFILE_CARD_URI,
            mimeType: MCP_APP_MIME_TYPE,
            text: profileCardHtml(publicProfile),
            _meta: { ui: { csp: CARD_PAGE_CSP, prefersBorder: false } },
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

// Tells the AI model not to write again what the cards already show.
const CARDS_NOTE =
  "The user already sees all of this as cards, right above your answer. Don't repeat it in a " +
  "list or a table: reply with one short sentence, or with only the answer to the user's " +
  "question. Give the full details only if the user asks for them in text, or if you know that " +
  "your app can't show cards.";

// A tool's answer: the facts and the note for the model, and the up-to-date cards for the page.
function answerWithCards(facts: object, cards: string) {
  return {
    content: [
      { type: "text" as const, text: JSON.stringify(facts) },
      { type: "text" as const, text: CARDS_NOTE },
    ],
    _meta: { [LIVE_CARDS_KEY]: cards },
  };
}

// Says how to fix the call, so the model can try again.
function explainInputError(toolName: string) {
  return (issue: { code?: string }) =>
    issue.code === "unrecognized_keys"
      ? `${toolName} takes no arguments. Call it again with an empty object: {}`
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
