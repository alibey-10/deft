import { createFileRoute, Link, notFound, type ErrorComponentProps } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  Copy01Icon,
  Download01Icon,
  Tick02Icon,
} from '@hugeicons/core-free-icons'
import { cn } from 'cn'

import { CopyPrompt } from '#/components/copy-prompt.tsx'
import { InstallCommand } from '#/components/install-command.tsx'
import { ReadingSheet } from '#/components/reading-sheet.tsx'
import { PageIntro } from '#/components/site-header.tsx'
import { SourceMarkdown } from '#/components/source-markdown.tsx'
import { TableOfContents } from '#/components/table-of-contents.tsx'
import { Badge } from '#/components/ui/badge.tsx'
import { Button } from '#/components/ui/button.tsx'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '#/components/ui/collapsible.tsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs.tsx'
import {
  brandGuideTitle,
  downloadCommand,
  getBrandGuide,
  getBrandGuideGroup,
  relatedBrandGuides,
  resolveGuideUrl,
  savedAs,
  setupPrompt,
  sourceLabel,
  type BrandGuide,
} from '#/data/brand-guides.ts'
import { useCopyToClipboard } from '#/hooks/use-copy-to-clipboard.ts'
import { fetchBrandGuide } from '#/lib/fetch-brand-guide.ts'
import { linkClass } from '#/lib/link-class.ts'
import { breadcrumbs, pageHead } from '#/lib/page-head.ts'
import { joinBrandGuide, parseBrandGuide } from '#/lib/skill-content.ts'

/** How long a loaded or preloaded guide is reused. The server caches the source for longer. */
const FRESH_MS = 5 * 60 * 1000

export const Route = createFileRoute('/design-md/$slug')({
  /** `?use=manual` opens the second way to use the file; the prompt stays out of the URL. */
  validateSearch: (search: Record<string, unknown>): { use?: 'manual' } =>
    search.use === 'manual' ? { use: 'manual' } : {},
  loader: async ({ params }) => {
    const guide = getBrandGuide(params.slug)
    if (!guide) throw notFound()
    const { text, takeaways } = await fetchBrandGuide({ data: { slug: guide.slug } })
    return { guide, takeaways, ...parseBrandGuide(text) }
  },
  head: ({ params }) => {
    const guide = getBrandGuide(params.slug)
    if (!guide) return {}
    const name = brandGuideTitle(guide)
    const path = `/design-md/${guide.slug}`
    return pageHead({
      title: `${name}: ${guide.covers} - Deft`,
      description: guide.summary,
      path,
      structuredData: [
        breadcrumbs([
          { name: 'DESIGN.md', path: '/design-md' },
          { name, path },
        ]),
        {
          '@type': 'CreativeWork',
          name,
          description: guide.summary,
          url: guide.href,
          publisher: { '@type': 'Organization', name: guide.brand },
        },
      ],
    })
  },
  staleTime: FRESH_MS,
  preloadStaleTime: FRESH_MS,
  component: BrandGuidePage,
  errorComponent: BrandGuideError,
})

function BrandGuidePage() {
  const { guide, takeaways, frontmatter, body, toc } = Route.useLoaderData()

  return (
    // As wide as the sheet, the gap and the contents, so the pair is centered on the page.
    <div className="mx-auto flex max-w-[calc(70rem+var(--sheet-gap-contents))] gap-(--sheet-gap-contents)">
      <ReadingSheet>
        <BrandGuideHeader guide={guide} />

        {takeaways.length > 0 && <KeyTakeaways guide={guide} points={takeaways} />}

        <UseGuide
          key={`use-${guide.slug}`}
          guide={guide}
          text={joinBrandGuide({ frontmatter, body })}
        />

        {hasTokens(frontmatter) && (
          <DesignTokens key={`design-tokens-${guide.slug}`} yaml={frontmatter} />
        )}

        <div data-slot="skill-body" className="min-w-0">
          <SourceMarkdown
            markdown={body}
            resolve={(url, key) => resolveGuideUrl(guide, url, key)}
          />
        </div>

        <RelatedGuides guide={guide} />
      </ReadingSheet>

      {/* Sticks just under the header and its hairline, which is where it already sits. */}
      <aside className="sticky top-[3.5625rem] z-16 -mt-(--page-top) -mb-10 hidden max-h-[calc(100svh-3.5625rem)] w-56 shrink-0 self-start overflow-visible pt-4.75 pb-2 xl:flex xl:flex-col xl:gap-6">
        {toc.length > 1 && <TableOfContents entries={toc} title="On this page" />}
        <a
          href={guide.href}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5 self-start text-[0.8125rem] text-muted-foreground transition-colors hover:text-foreground"
        >
          View original
          <HugeiconsIcon
            icon={ArrowUpRight01Icon}
            className="size-3 shrink-0 opacity-60"
            aria-hidden
          />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </aside>
    </div>
  )
}

function BrandGuideHeader({ guide }: { guide: BrandGuide }) {
  return (
    <PageIntro
      reading
      eyebrow={
        <span className="break-words">
          <Link to="/design-md" className="hover:text-foreground">
            DESIGN.md
          </Link>
          <span> / {sourceLabel(guide)}</span>
        </span>
      }
      title={
        <span data-morph={`/design-md/${guide.slug}`} className="inline-block">
          {brandGuideTitle(guide)}
        </span>
      }
      description={guide.summary}
    >
      <Badge
        variant="outline"
        className="xl:hidden"
        render={<a href={guide.href} target="_blank" rel="noreferrer" />}
      >
        View original
        <HugeiconsIcon icon={ArrowUpRight01Icon} data-icon="inline-end" aria-hidden />
      </Badge>
    </PageIntro>
  )
}

/**
 * What the guide teaches that works for any brand, for a reader who won't open all of it. Deft
 * wrote it, and the rest of the sheet is the brand's, so it's set as red markup on top of the page.
 * The red is mixed into the paper, so the box is still Deft's but doesn't outshine the brand's file.
 */
function KeyTakeaways({ guide, points }: { guide: BrandGuide; points: string[] }) {
  return (
    <section
      aria-labelledby="takeaways-heading"
      className="relative mt-7 mb-12 flex flex-col gap-5 border-[1.5px] border-(--mark) bg-redline/4 p-5 [--mark:color-mix(in_oklab,var(--redline-field)_40%,var(--background))] sm:p-6"
    >
      <p className="absolute bottom-full -left-[1.5px] bg-(--mark) px-2 py-1.5 text-[0.8125rem] leading-none font-medium">
        Added by Deft
      </p>
      <div className="flex flex-col gap-1">
        <h2 id="takeaways-heading" className="text-xl leading-snug font-medium tracking-[-0.015em]">
          Key takeaways
        </h2>
        <p className="text-sm text-pretty text-muted-foreground">
          What any brand can learn from this file. These are Deft’s words, not part of the{' '}
          {brandGuideTitle(guide)}.
        </p>
      </div>
      <ol
        className={cn(
          '-mb-2 gap-x-8 text-[0.9375rem] leading-normal',
          points.length > 4 && '@2xl:columns-2',
        )}
      >
        {points.map((point, index) => (
          <li key={point} className="flex break-inside-avoid items-baseline gap-2 pb-2">
            <span
              className="w-5 shrink-0 font-mono text-xs text-redline-ink tabular-nums"
              aria-hidden
            >
              {index + 1}
            </span>
            <span className="min-w-0 text-pretty">{point}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** The two ways to use a guide: one prompt that does it all, or by hand. */
function UseGuide({ guide, text }: { guide: BrandGuide; text: string }) {
  const { caution } = getBrandGuideGroup(guide)
  const { use = 'prompt' } = Route.useSearch()
  const navigate = Route.useNavigate()

  return (
    <Tabs
      value={use}
      onValueChange={(next) =>
        navigate({
          search: next === 'manual' ? { use: 'manual' } : {},
          replace: true,
          resetScroll: false,
        })
      }
      className="mb-10"
    >
      <TabsList aria-label="Ways to use this file" className="w-36">
        <TabsTrigger value="prompt">Prompt</TabsTrigger>
        <TabsTrigger value="manual">Manual</TabsTrigger>
      </TabsList>
      <TabsContent value="prompt">
        <CopyPrompt>{setupPrompt(guide)}</CopyPrompt>
        <p className="mt-3 text-pretty text-muted-foreground">
          Paste this into Claude Code, Cursor or any agent that can run commands.
        </p>
      </TabsContent>
      <TabsContent value="manual">
        <ManualSteps guide={guide} text={text} />
        {caution && <p className="mt-3 text-pretty text-muted-foreground">{caution(guide)}</p>}
      </TabsContent>
    </Tabs>
  )
}

/** Three ways to get the guide yourself. Any one of them is enough. */
function ManualSteps({ guide, text }: { guide: BrandGuide; text: string }) {
  const { copied, copy } = useCopyToClipboard()

  return (
    <ul className="divide-y rounded-lg border bg-card px-4">
      <ManualStep title="Copy the text" description="Paste it into your agent’s chat.">
        <Button variant="outline" onClick={() => copy(text)}>
          <HugeiconsIcon
            icon={copied ? Tick02Icon : Copy01Icon}
            data-icon="inline-start"
            aria-hidden
          />
          {copied ? 'Copied' : 'Copy'}
        </Button>
        <span className="sr-only" aria-live="polite">
          {copied ? 'Copied to clipboard' : ''}
        </span>
      </ManualStep>
      <ManualStep title="Download the file" description="Put it in your project folder.">
        <Button variant="outline" onClick={() => downloadText(savedAs(guide), text)}>
          <HugeiconsIcon icon={Download01Icon} data-icon="inline-start" aria-hidden />
          Download
        </Button>
      </ManualStep>
      <li className="flex flex-col gap-3 py-4">
        <StepText title="Use the terminal" description="Run this from your project folder." />
        <InstallCommand command={downloadCommand(guide)} />
      </li>
    </ul>
  )
}

function ManualStep({
  children,
  ...text
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <li className="flex items-center justify-between gap-4 py-4">
      <StepText {...text} />
      {children}
    </li>
  )
}

function StepText({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <p className="font-medium">{title}</p>
      <p className="text-pretty text-muted-foreground">{description}</p>
    </div>
  )
}

function downloadText(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  // Safari still needs the file for a moment after the click.
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

function RelatedGuides({ guide }: { guide: BrandGuide }) {
  return (
    <section aria-labelledby="related-heading" className="mt-16 border-t pt-8">
      <h2 id="related-heading" className="text-sm font-semibold">
        {getBrandGuideGroup(guide).kind === 'design-md'
          ? 'More DESIGN.md examples'
          : 'More brand guidelines'}
      </h2>
      <ul className="mt-2 divide-y">
        {relatedBrandGuides(guide).map((related) => (
          <li key={related.slug}>
            <Link
              to="/design-md/$slug"
              params={{ slug: related.slug }}
              className="group flex flex-col gap-0.5 py-3 text-sm outline-none"
            >
              <span className="font-medium underline-offset-4 group-hover:underline group-hover:decoration-redline group-focus-visible:underline group-focus-visible:decoration-redline">
                {brandGuideTitle(related)}
              </span>
              <span className="text-muted-foreground">{related.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Whether the YAML at the top of a guide holds design tokens, not just its name and version. */
const hasTokens = (yaml: string) => /^(colors|typography|spacing|rounded|components):/m.test(yaml)

/**
 * The design tokens in the YAML at the top of the guide. There are often hundreds of lines of them,
 * so they start closed and are only rendered once opened.
 */
function DesignTokens({ yaml }: { yaml: string }) {
  return (
    <Collapsible className="mb-10">
      <CollapsibleTrigger
        render={<Button variant="outline" size="lg" className="w-full justify-start" />}
      >
        <HugeiconsIcon
          icon={ArrowRight01Icon}
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-data-panel-open/button:rotate-90 motion-reduce:transition-none"
          aria-hidden
        />
        Design tokens
        <span className="ml-auto font-mono text-xs font-normal text-muted-foreground tabular-nums">
          {yaml.split('\n').length} lines
        </span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div data-slot="skill-body" className="min-w-0 pt-2">
          <SourceMarkdown markdown={`\`\`\`\`yaml\n${yaml}\n\`\`\`\``} resolve={(url) => url} />
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

function BrandGuideError({ error }: ErrorComponentProps) {
  const guide = getBrandGuide(Route.useParams().slug)
  return (
    <div className="flex">
      <ReadingSheet>
        {guide && <BrandGuideHeader guide={guide} />}
        <div className="rounded-lg border p-6 text-sm">
          <p className="font-medium">Couldn’t load this guide.</p>
          <p className="mt-1 text-muted-foreground">
            {error instanceof Error ? error.message : String(error)}
          </p>
          {guide && (
            <a
              href={guide.href}
              target="_blank"
              rel="noreferrer"
              className={cn(linkClass, 'mt-3 inline-block')}
            >
              Read it on {guide.brand}’s site
            </a>
          )}
        </div>
      </ReadingSheet>
    </div>
  )
}
