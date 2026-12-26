import { cn } from 'cn'
import { createFileRoute, Link } from '@tanstack/react-router'

import { CopyPrompt } from '#/components/copy-prompt.tsx'
import { DesignMdComparison } from '#/components/design-md-comparison.tsx'
import { PageIntro } from '#/components/site-header.tsx'
import {
  brandGuideGroups,
  brandGuides,
  brandGuideTitle,
  referencePrompt,
  sourceLabel,
  type BrandGuide,
  type BrandGuideGroup,
} from '#/data/brand-guides.ts'
import { breadcrumbs, pageHead, SITE_URL } from '#/lib/page-head.ts'

const TITLE = 'DESIGN.md design system examples from Resend and Nuxt'
const DESCRIPTION =
  'Browse DESIGN.md examples from Resend, NVIDIA, Mintlify and Nuxt. See how each design system handles color and type, then save one to your project.'

export const Route = createFileRoute('/design-md/')({
  head: () =>
    pageHead({
      title: `${TITLE} - Deft`,
      description: DESCRIPTION,
      path: '/design-md',
      structuredData: [
        breadcrumbs([{ name: 'DESIGN.md', path: '/design-md' }]),
        {
          '@type': 'CollectionPage',
          name: TITLE,
          description: DESCRIPTION,
          url: `${SITE_URL}/design-md`,
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: brandGuides.map((guide, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: brandGuideTitle(guide),
              url: `${SITE_URL}/design-md/${guide.slug}`,
            })),
          },
        },
      ],
    }),
  component: BrandGuidesPage,
})

function BrandGuidesPage() {
  return (
    <>
      <DesignMdComparison />
      <div className="px-4 pt-10 pb-10 lg:px-6">
        <div className="mx-auto flex max-w-5xl flex-col gap-14">
          <PageIntro
            title="Give your AI agent inspiration from top DESIGN.md examples"
            description={
              <>
                A DESIGN.md is a text file that tells your AI agent how your app should look and
                sound. With one, your agent can stay consistent across sessions and follow your
                taste and brand guidelines. Learn from these, then{' '}
                <Link
                  to="."
                  hash="write-your-own"
                  className={cn(linkClass, 'whitespace-nowrap text-foreground')}
                >
                  write your own
                </Link>
                .
              </>
            }
            className="-mb-4 pb-0"
          />
          {brandGuideGroups
            .filter((group) => group.kind === 'design-md')
            .map((group) => (
              <BrandGuideSection key={group.kind} group={group} />
            ))}
          <Notes />
          {brandGuideGroups
            .filter((group) => group.kind === 'guidelines')
            .map((group) => (
              <BrandGuideSection key={group.kind} group={group} />
            ))}
        </div>
      </div>
    </>
  )
}

function BrandGuideSection({ group: { heading, guides } }: { group: BrandGuideGroup }) {
  return (
    <section className="flex flex-col gap-7">
      {heading && (
        <div className="flex flex-col gap-1.5">
          <h2 className="text-[1.3125rem] font-semibold tracking-[-0.015em]">{heading.title}</h2>
          <p className="max-w-[62ch] text-sm text-pretty text-muted-foreground">
            {heading.description}
          </p>
        </div>
      )}
      <BrandGuideTable label={heading?.title ?? 'DESIGN.md examples'} guides={guides} />
    </section>
  )
}

/** Column widths, shared by the header row and the guide rows. */
const columns =
  'grid items-center md:grid-cols-[11rem_minmax(0,1fr)_13rem] md:gap-5 lg:grid-cols-[11rem_minmax(0,1fr)_18rem]'

/**
 * Guides as a table. It's built from roles because a row is one big link, and stacks on small
 * screens, where the header row is only read out.
 */
function BrandGuideTable({ label, guides }: { label: string; guides: BrandGuideGroup['guides'] }) {
  return (
    <div role="table" aria-label={label}>
      <div role="rowgroup" className="max-md:sr-only">
        <div role="row" className={cn(columns, 'pb-2.5 text-[0.8125rem] text-muted-foreground')}>
          <span role="columnheader">Brand</span>
          <span role="columnheader">Description</span>
          <span role="columnheader">Source</span>
        </div>
      </div>
      <div role="rowgroup" className="flex flex-col gap-1 border-t pt-2">
        {guides.map((guide) => (
          <div
            key={guide.slug}
            role="none"
            data-slot="guide-ledger-item"
            className="relative -mx-2 md:-mx-3"
          >
            <BrandGuideRow guide={guide} />
          </div>
        ))}
      </div>
    </div>
  )
}

const linkClass = 'underline decoration-redline/60 underline-offset-4 hover:decoration-redline'

const OWN_PROMPT =
  'Look through my app and list the colors, fonts, spacing and corners it uses. Where they clash, ask me which to keep. Ask how the app should look and sound, then write a DESIGN.md that says what each choice is for and what to avoid.'

/** What goes in a DESIGN.md, in the order Google's format sets. */
const parts = [
  { name: 'Overview', text: 'How the app should feel, in a sentence or two.' },
  { name: 'Colors', text: 'Each color, and the one job it has.' },
  { name: 'Typography', text: 'Your fonts, their sizes, and where each size goes.' },
  { name: 'Layout', text: 'The space between things, and how they line up.' },
  { name: 'Shapes', text: 'How round corners are.' },
  { name: 'Voice', text: 'How the app talks, with words to use and to skip.' },
  { name: 'Components', text: 'How buttons, forms and cards look.' },
  { name: 'Do’s and Don’ts', text: 'The habits you never want to see.' },
]

const notes: { id?: string; title: string; body: React.ReactNode }[] = [
  {
    title: 'What a DESIGN.md is',
    body: (
      <p>
        A text file with your design rules, kept in your project where your agent can read it. It
        says which colors, fonts, spacing and corners to use and when, so the agent picks the right
        blue instead of guessing. Some start with a list of exact values, called design tokens. The
        “.md” stands for Markdown, plain text with simple marks for headings and lists.
      </p>
    ),
  },
  {
    title: 'How to use a DESIGN.md',
    body: (
      <>
        <p>
          Open one, then download it into your project folder or copy its text into your agent’s
          chat. Then ask your agent to learn from it:
        </p>
        <CopyPrompt>{referencePrompt({ slug: 'vercel' })}</CopyPrompt>
        <p>
          Once you have your own, save it as DESIGN.md in your project. To have your agent look at
          it in every chat, add “Read DESIGN.md before any design work” to your AGENTS.md, or to
          your CLAUDE.md if you use Claude Code.
        </p>
      </>
    ),
  },
  {
    id: 'write-your-own',
    title: 'How to write your own',
    body: (
      <>
        <p>You don’t have to start from a blank page. Paste this into your agent:</p>
        <CopyPrompt>{OWN_PROMPT}</CopyPrompt>
        <p>These are the parts worth covering. Skip any you don’t need.</p>
        <dl className="grid gap-x-5 gap-y-1.5 sm:grid-cols-[9rem_1fr]">
          {parts.map(({ name, text }) => (
            <div key={name} className="contents">
              <dt className="font-medium text-foreground max-sm:mt-1.5">{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <p>
          The names and their order follow{' '}
          <a
            href="https://github.com/google-labs-code/design.md"
            target="_blank"
            rel="noreferrer"
            className={linkClass}
          >
            the open format from Google
          </a>
          .
        </p>
      </>
    ),
  },
  {
    title: 'DESIGN.md or SKILL.md?',
    body: (
      <p>
        A DESIGN.md describes one brand. A SKILL.md teaches a way of working, like motion or
        accessibility, that fits any brand. They go well together:{' '}
        <Link to="/skills" className={linkClass}>
          browse design skills
        </Link>
        .
      </p>
    ),
  },
  {
    title: 'Who writes these',
    body: (
      <p>
        The brands do. Deft copies each one from the brand’s own site or GitHub, checks for changes
        every 5 days and leaves the wording alone. Names and logos still belong to their owners, so
        read a brand’s terms before you publish anything that uses them.
      </p>
    ),
  },
]

function Notes() {
  return (
    <div className="divide-y border-y">
      {notes.map(({ id, title, body }) => (
        <section
          key={title}
          id={id}
          className="grid scroll-mt-14 gap-x-5 gap-y-1.5 py-6 md:grid-cols-[14rem_1fr]"
        >
          <h2 className="font-medium tracking-[-0.011em]">{title}</h2>
          <div className="flex max-w-[62ch] flex-col gap-3 text-[0.9375rem] leading-relaxed text-pretty text-reading">
            {body}
          </div>
        </section>
      ))}
    </div>
  )
}

/** One guide, drawn like a skill row: the brand's link covers the row. */
function BrandGuideRow({ guide }: { guide: BrandGuide }) {
  return (
    <div
      role="row"
      className={cn(
        columns,
        'relative min-w-0 gap-x-3 gap-y-1.5 rounded-lg px-2 py-4 text-[0.9375rem] transition-colors duration-150 ease-out before:pointer-events-none before:absolute before:inset-y-4 before:left-0 before:w-0.5 before:rounded-full before:bg-redline before:opacity-0 before:transition-opacity before:duration-150 focus-within:bg-card focus-within:ring-1 focus-within:ring-border focus-within:ring-inset focus-within:before:opacity-100 hover:bg-card hover:ring-1 hover:ring-border hover:ring-inset hover:before:opacity-100 motion-reduce:before:transition-none md:h-16 md:px-3 md:py-0',
      )}
    >
      <div role="rowheader" className="flex min-w-0 items-center gap-3">
        <img
          src={guide.logo ?? `https://github.com/${guide.github}.png?size=80`}
          alt=""
          loading="lazy"
          width={32}
          height={32}
          onError={(event) => {
            event.currentTarget.style.visibility = 'hidden'
          }}
          className="size-8 shrink-0 rounded-full bg-muted outline outline-1 -outline-offset-1 outline-foreground/10"
        />
        <span className="min-w-0 truncate font-medium tracking-[-0.011em] md:text-base">
          <Link
            to="/design-md/$slug"
            params={{ slug: guide.slug }}
            className="outline-none after:absolute after:inset-0 focus-visible:underline focus-visible:decoration-redline focus-visible:underline-offset-4"
          >
            <span data-morph={`/design-md/${guide.slug}`}>{guide.brand}</span>
          </Link>
        </span>
      </div>
      <p
        role="cell"
        className="min-w-0 text-[0.875rem] leading-snug text-reading md:line-clamp-2 md:text-[0.9375rem]"
      >
        {guide.description}
      </p>
      <p role="cell" className="min-w-0 truncate text-[0.8125rem] text-muted-foreground">
        {sourceLabel(guide)}
      </p>
    </div>
  )
}
