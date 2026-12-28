# Working on Deft

Deft is built with TanStack Start, Tailwind CSS and shadcn/ui on Cloudflare Workers, with
[Convex](https://convex.dev) as the backend. This page covers running, seeding and deploying it.
For what Deft is, see the [README](README.md).

## Getting started

The project uses [Vite+](https://viteplus.dev) (`vp`) on top of bun.

```bash
bun install        # also links .env.local from the main checkout into git worktrees
npx convex dev     # run in its own terminal: syncs convex/ to your dev deployment
bun run dev        # http://localhost:3000
```

`.env` holds the public dev Convex URLs, so the site runs against the shared dev deployment out of
the box. Secrets and per-machine settings (`CONVEX_DEPLOYMENT`, `OPENROUTER_API_KEY`) go in
`.env.local`, which is git-ignored.

Submitting a new skill locally also needs `ADMIN_TOKEN` (or `SUBMIT_TOKEN`) in `.env.local`, with the
same value as the dev Convex deployment. Without it the dialog says "Couldn't submit right now".

Before you push, run:

```bash
vp check           # format, lint and type check
vp test
```

Add a shadcn component:

```bash
bunx shadcn@latest add button
```

## Environment

| Variable                                  | Where                      | Used for                                       |
| ----------------------------------------- | -------------------------- | ---------------------------------------------- |
| `VITE_CONVEX_URL`, `VITE_CONVEX_SITE_URL` | `.env` / `.env.production` | Public Convex endpoints, inlined at build time |
| `OPENROUTER_API_KEY`                      | Worker + Convex            | `/ask` assistant and the skill classifier      |
| `ADMIN_TOKEN`                             | Worker + Convex            | `/admin` login and submission review           |
| `SUBMIT_TOKEN`                            | Worker + Convex (optional) | Skill submissions; falls back to `ADMIN_TOKEN` |
| `GITHUB_TOKEN`                            | Convex                     | Author repo scans and skill discovery crons    |
| `FIRECRAWL_API_KEY`                       | Convex                     | skills.sh discovery cron                       |

Set Convex variables with `npx convex env set <NAME> <value>` (add `--prod` for production).

## Data

The static registry lives in `src/data/registry.ts`. These scripts write to the dev deployment from
`.env.local`; pass `-- --prod` to target production.

```bash
vp run seed-convex              # upsert the registry and author profiles into Convex
vp run update-repo-stars        # refresh GitHub stars and descriptions in Convex
vp run update-author-profiles   # rewrite src/data/author-profiles.json from GitHub
```

The GitHub scripts use `$GITHUB_TOKEN`, falling back to `gh auth token`. Convex crons in
`convex/crons.ts` rescan author repos every 72 hours and pull new UI skills from skills.sh every 48.
The rescan also updates descriptions that changed on GitHub, except for skills in the registry: edit
those in `src/data/registry.ts` and seed again.

## Deploy

```bash
bun run deploy     # vp build + wrangler deploy
npx convex deploy  # push convex/ to production
```

`vp build` loads `.env.production` on top of `.env`, so builds ship against the production Convex
deployment.

## MCP server

The site serves a public, read-only MCP server at `/mcp` (Streamable HTTP, no auth), so any agent
or editor can search and read Deft's skills. Tools: `search_skills`, `get_skill`, `list_topics`,
`browse_topic`. Code lives in `src/lib/mcp/`.

Setup instructions for each client live on [usedeft.dev/docs/mcp](https://usedeft.dev/docs/mcp).
Locally, use `http://localhost:3000/mcp` while `bun run dev` is running. Inspect it with
`npx @modelcontextprotocol/inspector`.

### WebMCP

Every page also registers the same tools in the browser through [WebMCP](https://webmachinelearning.github.io/webmcp/)
(`document.modelContext`, falling back to `navigator.modelContext`), plus `get_current_page`,
`open_skill` and `open_topic` to drive the open tab. The schemas come from `/mcp`'s `tools/list`
and calls are forwarded to `tools/call`, so both surfaces stay in sync. Code lives in
`src/lib/webmcp.ts` and `src/components/webmcp-tools.tsx`; it does nothing when the API is missing.
