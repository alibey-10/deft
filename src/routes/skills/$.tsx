import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { cn } from 'cn'
import { ArrowUpRight01Icon, GithubIcon, StarIcon } from '@hugeicons/core-free-icons'

import { InlineCode } from '#/components/inline-code.tsx'
import { InstallCommand } from '#/components/install-command.tsx'
import { PageIntro } from '#/components/site-header.tsx'
import { ReadingSheet } from '#/components/reading-sheet.tsx'
import { SkillFileSwitcher } from '#/components/skill-file-switcher.tsx'
import { SkillMarkdown } from '#/components/skill-markdown.tsx'
import { TableOfContents } from '#/components/table-of-contents.tsx'
import { Badge } from '#/components/ui/badge.tsx'
import { loadDirectory, topicLabel, useDirectory, type RegistrySkill } from '#/lib/directory.ts'
import { fetchSkillMarkdown } from '#/lib/fetch-skill.ts'
import { buildInstallCommand } from '#/lib/install-command.ts'
import { linkClass } from '#/lib/link-class.ts'
import { absoluteUrl, breadcrumbs, pageHead } from '#/lib/page-head.ts'
import { parseSkill } from '#/lib/skill-content.ts'
import {
  formatAuthorName,
  getSkillHeading,
  getSkillMetaDescription,
  getSkillTitle,
} from '#/lib/skill-meta.ts'
import { formatSkillSummary } from '#/lib/skill-summary.ts'

/** Up to this many files (SKILL.md included) show as plain tabs; more get the file switcher. */
const MAX_FILE_TABS = 3
/** How long a loaded or preloaded skill is reused. The server caches the source for longer. */
const FRESH_MS = 5 * 60 * 1000

export const Route = createFileRoute('/skills/$')({
  validateSearch: (search: Record<string, unknown>): { file?: string } =>
    typeof search.file === 'string' && search.file ? { file: search.file } : {},
  loaderDeps: ({ search }) => ({ file: search.file }),
  loader: async ({ params, deps, context }) => {
    const directory = await loadDirectory(context.queryClient)
    const skill = directory.getSkill(params._splat ?? '')
    if (!skill) throw notFound()
    if (deps.file && !skill.files?.includes(deps.file)) throw notFound()
    const author = directory.getAuthor(skill.sourceKey)
    const authorDisplayName = author?.profile?.name?.trim() || author?.name || skill.user
    const { url, text } = await fetchSkillMarkdown({
      data: { pathSlug: skill.pathSlug, file: deps.file },
    })
    return {
      pathSlug: skill.pathSlug,
      file: deps.file,
      url,
      meta: {
        name: skill.name,
        author: authorDisplayName,
        authorKey: skill.sourceKey,
        githubUrl: skill.githubUrl,
        description: skill.description,
      },
      ...parseSkill(text),
    }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const { name, author, authorKey, githubUrl, description } = loaderData.meta
    const heading = getSkillHeading(name)
    const formattedAuthor = formatAuthorName(author)
    const metaDescription = getSkillMetaDescription(description, heading, formattedAuthor)
    const path = `/skills/${loaderData.pathSlug}`
    return pageHead({
      title: getSkillTitle(name, author),
      description: metaDescription,
      path,
      image: {
        path: `/og/skills/${loaderData.pathSlug}.png`,
        alt: `${heading} by ${formattedAuthor || author}, with the opening of its file`,
      },
      structuredData: [
        breadcrumbs([
          { name: 'Skills', path: '/skills' },
          { name: formattedAuthor || author, path: `/authors/${authorKey}` },
          { name: heading, path },
        ]),
        {
          '@type': 'SoftwareSourceCode',
          name: heading,
          description: metaDescription,
          url: absoluteUrl(path),
          codeRepository: githubUrl,
        },
      ],
    })
  },
  staleTime: FRESH_MS,
  preloadStaleTime: FRESH_MS,
  component: SkillPage,
  errorComponent: SkillError,
})

function SkillPage() {
  const { pathSlug, file, url, body, toc } = Route.useLoaderData()
  const skill = useDirectory().getSkill(pathSlug)
  if (!skill) throw notFound()

  return (
    // As wide as the sheet, the gap and the contents. Spare width goes outside the pair, so the
    // contents stay closer to the sheet than the sidebar is.
    <div className="mx-auto flex max-w-[calc(70rem+var(--sheet-gap-contents))] gap-(--sheet-gap-contents)">
      <ReadingSheet>
        <SkillHeader skill={skill} />

        <section aria-labelledby="install-heading" className="mb-10 flex flex-col gap-2.5">
          <h2 id="install-heading" className="text-sm font-semibold">
            Install
          </h2>
          <InstallCommand command={buildInstallCommand(skill)} />
        </section>

        {skill.files && skill.files.length > 0 && <FileTabs skill={skill} active={file} />}

        <div data-slot="skill-body" className="min-w-0">
          <SkillMarkdown skill={skill} markdown={body} sourceUrl={url} />
        </div>

        <RelatedSkills skill={skill} />
      </ReadingSheet>

      {/* Sticks just under the header and its hairline, which is where it already sits. */}
      <aside className="sticky top-[3.5625rem] z-16 -mt-(--page-top) -mb-10 hidden max-h-[calc(100svh-3.5625rem)] w-56 shrink-0 self-start overflow-visible pt-4.75 pb-2 xl:flex xl:flex-col xl:gap-6">
        {toc.length > 1 && <TableOfContents entries={toc} />}
        <div className="flex flex-col gap-2">
          {skill.stars !== undefined && <GithubStarsLink skill={skill} stars={skill.stars} />}
          <ViewSourceLink href={skill.githubUrl} />
        </div>
      </aside>
    </div>
  )
}

function SkillHeader({ skill }: { skill: RegistrySkill }) {
  return (
    <PageIntro
      reading
      eyebrow={
        <span>
          <Link
            to="/authors/$author"
            params={{ author: skill.sourceKey }}
            className="hover:text-foreground"
          >
            {skill.user}
          </Link>
          <span> / {skill.repo}</span>
        </span>
      }
      title={
        <span data-morph={`/skills/${skill.pathSlug}`} className="inline-block">
          {getSkillHeading(skill.name)}
        </span>
      }
      description={<InlineCode text={skill.description} />}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant="outline"
          className="xl:hidden"
          render={<a href={skill.githubUrl} target="_blank" rel="noreferrer" />}
        >
          <HugeiconsIcon icon={GithubIcon} data-icon="inline-start" aria-hidden />
          View source
        </Badge>
        {skill.topics.map((topic) => (
          <Badge
            key={topic}
            variant="outline"
            render={<Link to="/topics/$topic" params={{ topic }} />}
          >
            {topicLabel(topic)}
          </Badge>
        ))}
      </div>
    </PageIntro>
  )
}

const fullNumber = new Intl.NumberFormat('en')

/** The repo's star count, styled to pair with the View source link beneath it. */
function GithubStarsLink({ skill, stars }: { skill: RegistrySkill; stars: number }) {
  return (
    <a
      href={`https://github.com/${skill.user}/${skill.repo}/stargazers`}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-1.5 self-start text-[0.8125rem] text-muted-foreground transition-colors hover:text-foreground"
    >
      <HugeiconsIcon icon={StarIcon} className="size-3.5 shrink-0" aria-hidden />
      <span className="tabular-nums">{fullNumber.format(stars)}</span>
      {stars === 1 ? 'star' : 'stars'}
      <span className="sr-only">on GitHub (opens in a new tab)</span>
    </a>
  )
}

/** Sits under the table of contents, so it reads as one more quiet link rather than a button. */
function ViewSourceLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group/source flex items-center gap-1.5 self-start text-[0.8125rem] text-muted-foreground transition-colors hover:text-foreground"
    >
      <HugeiconsIcon icon={GithubIcon} className="size-3.5 shrink-0" aria-hidden />
      View source
      <HugeiconsIcon
        icon={ArrowUpRight01Icon}
        className="size-3 shrink-0 opacity-60 transition-transform group-hover/source:translate-x-px group-hover/source:-translate-y-px"
        aria-hidden
      />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  )
}

function FileTabs({ skill, active }: { skill: RegistrySkill; active?: string }) {
  const files = ['SKILL.md', ...(skill.files ?? [])]
  if (files.length > MAX_FILE_TABS)
    return <SkillFileSwitcher pathSlug={skill.pathSlug} files={files} active={active} />
  return (
    <nav aria-label="Skill files" className="mb-8 flex flex-wrap gap-1 border-b pb-3">
      {files.map((name) => {
        const isMain = name === 'SKILL.md'
        const current = isMain ? !active : active === name
        return (
          <Link
            key={name}
            to="/skills/$"
            params={{ _splat: skill.pathSlug }}
            search={isMain ? {} : { file: name }}
            aria-current={current ? 'page' : undefined}
            className="rounded-md px-2.5 py-1 font-mono text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground"
          >
            {name}
          </Link>
        )
      })}
    </nav>
  )
}

function RelatedSkills({ skill }: { skill: RegistrySkill }) {
  const { allSkills, getAuthor } = useDirectory()
  const topicSet = new Set(skill.topics)
  const related = allSkills
    .filter((other) => other.pathSlug !== skill.pathSlug)
    .map((other) => ({
      skill: other,
      shared: other.topics.filter((topic) => topicSet.has(topic)).length,
    }))
    .filter((entry) => entry.shared > 0)
    .sort(
      (a, b) =>
        b.shared - a.shared ||
        (b.skill.stars ?? 0) - (a.skill.stars ?? 0) ||
        a.skill.name.localeCompare(b.skill.name),
    )
    .slice(0, 4)

  if (related.length === 0) return null

  return (
    <section aria-labelledby="related-skills-heading" className="mt-16 border-t pt-8">
      <h2 id="related-skills-heading" className="text-sm font-semibold">
        Related skills
      </h2>
      <ul className="mt-2 divide-y">
        {related.map(({ skill: item }) => {
          const author = getAuthor(item.sourceKey)
          const authorName = author?.profile?.name?.trim() || author?.name || item.user
          return (
            <li key={item.pathSlug}>
              <Link
                to="/skills/$"
                params={{ _splat: item.pathSlug }}
                className="group flex flex-col gap-0.5 py-3 text-sm outline-none"
              >
                <span className="flex items-baseline gap-2">
                  <span className="font-medium underline-offset-4 group-hover:underline group-hover:decoration-redline group-focus-visible:underline group-focus-visible:decoration-redline">
                    {item.name}
                  </span>
                  <span className="text-muted-foreground">by {authorName}</span>
                </span>
                <span className="line-clamp-2 text-muted-foreground">
                  {formatSkillSummary(item.description)}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function SkillError() {
  const { _splat } = Route.useParams()
  const skill = useDirectory().getSkill(_splat ?? '')
  return (
    <div className="flex">
      <ReadingSheet>
        {skill && <SkillHeader skill={skill} />}
        <div className="rounded-lg border p-6 text-sm">
          <p className="font-medium">Couldn’t load this skill.</p>
          {skill && (
            <a
              href={skill.githubUrl}
              target="_blank"
              rel="noreferrer"
              className={cn(linkClass, 'mt-3 inline-block')}
            >
              Read it on GitHub
            </a>
          )}
        </div>
      </ReadingSheet>
    </div>
  )
}
