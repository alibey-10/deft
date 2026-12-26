import { cn } from 'cn'
import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { getRequestUrl } from '@tanstack/react-start/server'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons'

import { CodeBlock } from '#/components/code-block.tsx'
import { CopyPrompt } from '#/components/copy-prompt.tsx'
import { InstallCommand } from '#/components/install-command.tsx'
import { SiteFooter } from '#/components/site-footer.tsx'
import { PageIntro } from '#/components/site-header.tsx'
import { buttonVariants } from '#/components/ui/button.tsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs.tsx'

/** The MCP endpoint on whichever host served this page (prod, preview or localhost). */
const getMcpUrl = createServerFn({ method: 'GET' }).handler(() =>
  new URL('/mcp', getRequestUrl()).toString(),
)

export const Route = createFileRoute('/docs/mcp')({
  head: () => ({
    meta: [
      { title: 'MCP - Deft' },
      {
        name: 'description',
        content:
          'Connect Claude, Cursor, VS Code, Codex or any MCP client to Deft’s skills and DESIGN.md files.',
      },
    ],
  }),
  loader: async () => ({ url: await getMcpUrl() }),
  component: McpPage,
})

const SERVER = 'deft'

/** Things to ask, and what comes back. */
const examples = [
  {
    title: 'Skills',
    prompts: [
      {
        prompt: 'Find Deft skills that help me fix a janky animation, and compare the top three.',
        result:
          'You get a short list with what each skill is for, who wrote it and a link to read it.',
      },
      {
        prompt: 'Review my homepage with the web design guidelines skill from Deft.',
        result:
          'Your agent reads the skill through Deft and follows it, so there’s nothing to install.',
      },
      {
        prompt: 'Find the best accessibility audit skill in Deft and install it in this project.',
        result:
          'Deft gives your agent the install command, and the skill stays in your project for next time.',
      },
    ],
  },
  {
    title: 'DESIGN.md',
    prompts: [
      {
        prompt: 'Which DESIGN.md files in Deft cover motion? Compare how they handle it.',
        result: 'You get an answer from the brands’ own files, with a link to each one.',
      },
      {
        prompt:
          'Read Resend’s DESIGN.md from Deft as a reference, then help me write one for my app. Ask about my colors, type and tone first.',
        result:
          'You end up with a DESIGN.md of your own. Resend’s shows your agent what to cover, and your answers fill it in.',
      },
    ],
  },
]

/** The server's tools (`lib/mcp/tools.server.ts`), in words for people. */
const tools = [
  { name: 'search_skills', description: 'Finds skills by name, topic, author or what they do.' },
  {
    name: 'get_skill',
    description: 'Reads a skill or one of its reference files, and gives its install command.',
  },
  { name: 'list_topics', description: 'Lists the topics skills are grouped under.' },
  { name: 'browse_topic', description: 'Lists the skills in one topic, most-starred first.' },
  {
    name: 'search_design_md',
    description: 'Finds DESIGN.md files and brand guidelines by brand or keyword.',
  },
  {
    name: 'get_design_md',
    description: 'Reads a brand’s DESIGN.md or brand guidelines, with key takeaways.',
  },
]

function McpPage() {
  const { url } = Route.useLoaderData()

  return (
    <>
      <article className="mx-auto max-w-5xl">
        <PageIntro
          title="Deft MCP"
          description={
            <>
              Let your coding agent search and read every skill and DESIGN.md in Deft through the{' '}
              <a
                href="https://modelcontextprotocol.io"
                target="_blank"
                rel="noreferrer"
                className="text-foreground underline decoration-redline/60 underline-offset-4 hover:decoration-redline"
              >
                Model Context Protocol
              </a>
              . It’s free and read-only, with no account or API key.
            </>
          }
        />
        <Section title="Setup" description="Pick the app you use.">
          <ClientTabs url={url} />
        </Section>
        <Section
          title="How to use it"
          description="Ask in your own words, and say “Deft” so your agent knows where to look. Or copy one of these."
        >
          <div className="flex flex-col gap-10">
            {examples.map(({ title, prompts }) => (
              <div key={title} className="flex flex-col gap-4">
                <h3 className="font-medium tracking-[-0.011em]">{title}</h3>
                <ul className="flex flex-col gap-6">
                  {prompts.map(({ prompt, result }) => (
                    <li key={prompt} className="flex flex-col gap-2">
                      <CopyPrompt>{prompt}</CopyPrompt>
                      <Note>{result}</Note>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
        <Section
          title="Tools"
          description="Your agent picks the right one. You don’t have to name them."
        >
          <ToolList />
        </Section>
      </article>
      <SiteFooter className="mt-16 border-t pt-10" />
    </>
  )
}

/** A heading with a line of help, beside its content where there's room. */
function Section({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className="grid items-baseline grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-5 border-t py-10 md:grid-cols-[14rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-[1.3125rem] font-semibold tracking-[-0.015em]">{title}</h2>
        <p className="text-sm leading-relaxed text-pretty text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  )
}

function ToolList() {
  return (
    <dl className="divide-y">
      {tools.map(({ name, description }) => (
        <div
          key={name}
          className="grid items-baseline gap-x-6 gap-y-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-[10rem_minmax(0,1fr)]"
        >
          <dt className="font-mono text-[0.8125rem]">{name}</dt>
          <dd className="text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground">
            {description}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function UrlField({ url }: { url: string }) {
  return <InstallCommand command={url} prompt="" copyLabel="Copy server URL" />
}

/** A link styled as a button that opens a client's install flow. */
function InstallLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className={cn(buttonVariants({ variant: 'outline' }), 'w-fit')}>
      {children}
      <HugeiconsIcon icon={ArrowUpRight01Icon} data-icon="inline-end" aria-hidden />
    </a>
  )
}

function Note({ children }: { children: React.ReactNode }) {
  return <p className="text-sm leading-relaxed text-pretty text-muted-foreground">{children}</p>
}

function ClientTabs({ url }: { url: string }) {
  const cursorLink = `cursor://anysphere.cursor-deeplink/mcp/install?name=${SERVER}&config=${btoa(
    JSON.stringify({ url }),
  )}`
  const vscodeConfig = JSON.stringify({ name: SERVER, type: 'http', url })
  const vscodeLink = `vscode:mcp/install?${encodeURIComponent(vscodeConfig)}`
  const mcpServers = (key: 'url' | 'serverUrl') =>
    JSON.stringify({ mcpServers: { [SERVER]: { [key]: url } } }, null, 2)

  const clients = [
    {
      id: 'claude-code',
      label: 'Claude Code',
      body: (
        <>
          <InstallCommand command={`claude mcp add --transport http ${SERVER} ${url}`} />
          <Note>
            Add <Code>--scope user</Code> to use it in every project. Run <Code>/mcp</Code> in
            Claude Code to check the connection.
          </Note>
        </>
      ),
    },
    {
      id: 'cursor',
      label: 'Cursor',
      body: (
        <>
          <InstallLink href={cursorLink}>Add to Cursor</InstallLink>
          <Note>
            Or add it to <Code>~/.cursor/mcp.json</Code> (or <Code>.cursor/mcp.json</Code> to share
            it with a project):
          </Note>
          <CodeBlock label="~/.cursor/mcp.json" code={mcpServers('url')} />
          <Note>
            Check it’s switched on in{' '}
            <strong className="text-foreground">Cursor Settings → MCP</strong>.
          </Note>
        </>
      ),
    },
    {
      id: 'vscode',
      label: 'VS Code',
      body: (
        <>
          <InstallLink href={vscodeLink}>Install in VS Code</InstallLink>
          <Note>Or from a terminal:</Note>
          <InstallCommand command={`code --add-mcp '${vscodeConfig}'`} />
          <Note>
            The tools show up in Copilot Chat’s Agent mode. For one workspace, add it under{' '}
            <Code>servers</Code> in <Code>.vscode/mcp.json</Code>.
          </Note>
        </>
      ),
    },
    {
      id: 'codex',
      label: 'Codex',
      body: (
        <>
          <InstallCommand command={`codex mcp add ${SERVER} --url ${url}`} />
          <Note>
            Or add it to <Code>~/.codex/config.toml</Code>, then run <Code>/mcp</Code> in Codex to
            check it:
          </Note>
          <CodeBlock
            label="~/.codex/config.toml"
            code={`[mcp_servers.${SERVER}]\nurl = "${url}"`}
          />
        </>
      ),
    },
    {
      id: 'windsurf',
      label: 'Windsurf',
      body: (
        <>
          <CodeBlock label="~/.codeium/windsurf/mcp_config.json" code={mcpServers('serverUrl')} />
          <Note>
            Windsurf uses <Code>serverUrl</Code>, not <Code>url</Code>. Open the MCPs icon in
            Cascade, choose Configure, save, then refresh.
          </Note>
        </>
      ),
    },
    {
      id: 'claude',
      label: 'Claude app',
      body: (
        <>
          <Note>
            In claude.ai or Claude Desktop, go to{' '}
            <strong className="text-foreground">
              Settings → Connectors → Add custom connector
            </strong>
            , name it <Code>Deft</Code> and paste the server URL. On Team and Enterprise plans an
            owner may need to add it first.
          </Note>
          <UrlField url={url} />
        </>
      ),
    },
    {
      id: 'other',
      label: 'Other',
      body: (
        <>
          <Note>
            Any client that supports remote MCP servers over Streamable HTTP can connect. No headers
            or auth are needed.
          </Note>
          <UrlField url={url} />
        </>
      ),
    },
  ]

  return (
    <Tabs defaultValue="claude-code">
      <TabsList
        variant="ghost"
        className="w-full flex-wrap justify-start gap-1 group-data-horizontal/tabs:h-auto"
      >
        {clients.map((client) => (
          <TabsTrigger key={client.id} value={client.id} className="flex-none">
            {client.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {clients.map((client) => (
        <TabsContent key={client.id} value={client.id} className="flex flex-col gap-3 pt-3">
          {client.body}
        </TabsContent>
      ))}
    </Tabs>
  )
}

function Code({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.8125rem] text-foreground">
      {children}
    </code>
  )
}
