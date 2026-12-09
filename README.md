<p align="center">
  <a href="https://usedeft.dev"><img src="public/logo.svg" alt="Deft" width="64" height="64"></a>
</p>

<h1 align="center">Deft</h1>

<p align="center">
  <strong>Agent skills for tasteful UI.</strong><br>
  End AI slop with skills that teach your agent interface craft.
</p>

<p align="center">
  <a href="https://usedeft.dev"><strong>Browse skills</strong></a> ·
  <a href="https://usedeft.dev/ask">Ask the assistant</a> ·
  <a href="https://usedeft.dev/docs/mcp">Connect over MCP</a>
</p>

<p align="center">
  <a href="https://usedeft.dev"><img src="public/og.png" alt="Deft, a directory of UI skills for coding agents" width="720"></a>
</p>

---

Coding agents can build an interface in seconds. Making it feel considered is another matter: the
spacing, the type, the motion, the focus states, the things a good designer notices and a model
skips. That knowledge already exists, written down as `SKILL.md` files by designers and engineers
who care about it. It's just scattered across hundreds of GitHub repos.

**Deft collects it in one place.** Hundreds of skills from more than a hundred authors, sorted by
what they teach, searchable, and one command away from your agent.

## What's inside

- **Design craft.** Visual hierarchy, typography, color, spacing, taste and polish.
- **Motion and interaction.** Animation timing, transitions, microinteractions and feedback.
- **Accessibility.** WCAG audits, inclusive patterns and remediation workflows.
- **Systems.** Design systems, component architecture, shadcn/ui and component libraries.
- **Your stack.** React, Next.js, Vue, Nuxt, React Native, Expo, SwiftUI, Three.js, Remotion and more.
- **Engineering quality.** Performance, testing, debugging and code quality for UI code.

Every skill links back to its author and source repo, with GitHub stars to show what people
actually use. Deft rescans authors' repos and picks up new UI skills on its own, so the directory
keeps up without anyone curating it by hand.

## Three ways to use it

### 1. Browse and install

Find a skill on [usedeft.dev](https://usedeft.dev) by topic, by author or by search, read it in
full, then copy its install command:

```bash
npx skills add https://github.com/<author>/<repo> --skill <skill-name>
```

### 2. Ask

Not sure what you need? Describe the task on [usedeft.dev/ask](https://usedeft.dev/ask) and the
assistant will point you at the skills that fit.

### 3. Let your agent find them

Deft runs a free, read-only [MCP](https://modelcontextprotocol.io) server. No account, no API key.
Connect it once and your agent can search, read and compare every skill in the directory on its own.

```bash
claude mcp add --transport http deft https://usedeft.dev/mcp
```

Cursor, VS Code and Windsurf (`mcp.json`):

```json
{ "mcpServers": { "deft": { "url": "https://usedeft.dev/mcp" } } }
```

Then just ask:

> Which Deft skills cover React animation? Compare the top three.

> Read the Deft skill for web design guidelines and review this page against it.

Browser agents get the same tools on every page through [WebMCP](https://webmachinelearning.github.io/webmcp/).
More on the [MCP page](https://usedeft.dev/docs/mcp).

## Share a skill

Written a skill that makes agents better at UI? Submit it from [usedeft.dev](https://usedeft.dev)
with **Submit a skill**.

---

<p align="center">
  <sub>Want to run Deft yourself or help build it? See <a href="CONTRIBUTING.md">CONTRIBUTING.md</a>.</sub>
</p>
