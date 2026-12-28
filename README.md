**Live site:** https://portfolio-michal-taflevich.vercel.app

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Code quality tools

| Command                | Tool                           | What it does                                                |
| ---------------------- | ------------------------------ | ----------------------------------------------------------- |
| `npm run validate`     | All of the below               | Runs lint, format check, typecheck and tests, in that order |
| `npm run fix`          | ESLint + Prettier              | Fixes lint problems it can and formats all files            |
| `npm run format`       | Prettier (formatter)           | Formats all files                                           |
| `npm run format:check` | Prettier                       | Checks formatting without changing files                    |
| `npm run lint`         | ESLint (linter)                | Finds bugs and bad patterns; fails on any warning           |
| `npm run lint:fix`     | ESLint                         | Same as lint, and fixes what it can                         |
| `npm run typecheck`    | TypeScript                     | Checks types (`tsc --noEmit`)                               |
| `npm test`             | Vitest + React Testing Library | Runs the tests in `__tests__/`                              |
| `npm run test:watch`   | Vitest                         | Runs the tests again whenever a file changes                |

Run the full check with `npm run validate`. CI runs the same command on every push and pull request.

## AI chat

The chat's server code is in `app/api/chat/route.ts`; its facts, rules and limits are in `lib/chat/`.

- The model is reached through the Vercel AI Gateway, so there is no API key in the code.
  On Vercel this works automatically. To run it locally, link the project and pull a
  short-lived token into `.env.local` (never committed):

  ```bash
  npx vercel link
  npx vercel env pull
  ```

- The chat answers only when the environment variable `CHAT_ENABLED` is `true`.
  Otherwise `/api/chat` returns `503` and never calls the model.
- Requests are limited per visitor (10 a minute and 30 a day) and for the whole site (300 a
  day). A visitor is known by their IP address (for IPv6, by its first 4 groups). Only messages
  that pass validation count toward the daily limits. The counts live in Upstash Redis,
  connected to the Vercel project (`KV_REST_API_URL`, `KV_REST_API_TOKEN`). If the database is
  missing or doesn't answer, the chat refuses requests (`500`) instead of letting them through.
- All limits (model, answer length, message length, number of messages, timeout, rate limits)
  are in `lib/chat/config.ts`.

## MCP server

The site has an [MCP](https://modelcontextprotocol.io) server, so AI apps like Claude can ask it
for information: https://portfolio-michal-taflevich.vercel.app/api/mcp

Its code is in `app/api/mcp/route.ts`, and it has these tools:

| Tool            | What it returns                                                                                          | Where the information is |
| --------------- | -------------------------------------------------------------------------------------------------------- | ------------------------ |
| `list_projects` | The projects the Projects section shows                                                                  | `lib/projects.ts`        |
| `get_profile`   | Who Michal is: introduction, location, languages, strengths, interests and the job Michal is looking for | `lib/chat/profile.ts`    |

`get_profile` returns only the fields listed in `lib/mcp/profile-card.ts`, never the whole profile.

In apps that support [MCP Apps](https://modelcontextprotocol.io/extensions/apps/overview), the
answers also appear as cards inside the conversation, in the site's colors and in light or dark
mode. Other apps get the same information as text. The cards' shared page is in
`lib/mcp/card-page.ts`. It loads the site's two fonts from Google Fonts.

- Anyone can call it without signing in, so its tools are read-only and return only public data.
- One address can send 60 requests a minute (`lib/mcp/rate-limit.ts`). The counts live in the same
  Upstash Redis database as the chat's. If the database is missing or doesn't answer, requests go
  through, so the server also works locally without it.
- The rules for changing it or adding a tool are in `.claude/skills/mcp/SKILL.md`.

### Connect Claude Code

To the live site:

```bash
claude mcp add --transport http portfolio https://portfolio-michal-taflevich.vercel.app/api/mcp
```

Or to your own computer, while `npm run dev` is running:

```bash
claude mcp add --transport http portfolio-local http://localhost:3000/api/mcp
```

Then ask something only the site can answer, such as "Which of Michal's projects use Python?"

### Test it with MCP Inspector

While `npm run dev` is running, open the Inspector in another terminal:

```bash
npx @modelcontextprotocol/inspector@latest --server-url http://localhost:3000/api/mcp --transport http
```

Turn on the server's switch, open **Tools**, choose **List projects** and select **Execute Tool**.
To check the error for bad input, turn on **Edit as JSON** and send `{"tech": "React"}`.
To see a tool's cards, open **Apps** and choose the tool.
