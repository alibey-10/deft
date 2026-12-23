# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Developers who ship UI with a coding agent (Claude Code, Cursor, VS Code or any MCP client) and are tired of output that looks generated. They may not know what an agent skill is. Secondary: designers and design engineers who want agents to respect craft, and authors who want their skills found.

## Product Purpose

Deft is a directory of agent skills (`SKILL.md` files) for UI and design work. Skills are scattered across GitHub; Deft collects them in one place so a developer can find one, read it in full and install it with one command. Success is a visitor installing a skill, or connecting their agent so it can find skills itself.

## Positioning

A directory only for interface craft, where every skill can be read in full before installing, and which the agent can search on its own through a public MCP server.

## Operating Context

Visitors arrive mid-project, usually on a desktop next to a terminal or editor. Skills install with `npx skills add https://github.com/<user>/<repo> --skill <name>`.

## Capabilities and Constraints

- Browse by topic or author; search the full list at `/skills`.
- Skill pages show the full `SKILL.md`, its reference files and its install command.
- Ask Deft (`/ask`): describe what you are building and get skill recommendations.
- Public MCP server at `https://usedeft.dev/mcp`: free, no account or API key.
- The directory rescans author repos and pulls in new UI skills as they appear.
- Anyone can submit a skill; its topics are picked automatically.
- Skill, author and star counts change constantly: always read them from the directory, never hard-code them.
- Stars belong to a GitHub repo, not to a single skill.

## Brand Commitments

- Name: Deft. Drawn lowercase wordmark (`public/logo.svg`).
- The Redline look: cool paper, blue-slate ink, a designer's markup red for annotation, focus and active states; Hanken Grotesk with Fragment Mono for code. Light and dark themes.
- Plain wording. Existing line: "End AI slop with design skills that teach your agent interface craft."

## Evidence on Hand

- Live directory data (Convex): skills, authors, topics, repo stars, repo descriptions.
- Short clips made by skill authors, in `public/picks/`, with posters.
- No testimonials, customer logos, usage numbers or benchmarks exist. Do not invent them.

## Product Principles

1. Show the work a skill does before explaining what a skill is.
2. Credit the author wherever a skill appears.
3. Every number on the site comes from the directory.
4. The agent is a user too: anything a person can find, an agent can find.

## Accessibility & Inclusion

Keyboard operable, reduced motion respected, 4.5:1 body contrast in both themes.
