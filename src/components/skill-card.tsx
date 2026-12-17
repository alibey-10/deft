import { cn } from 'cn'
import { Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, SparklesIcon, StarIcon } from '@hugeicons/core-free-icons'

import { AuthorAvatar } from '#/components/author-avatar.tsx'
import { AuthorHoverLink } from '#/components/author-hover-card.tsx'
import { HighlightedText } from '#/components/highlighted-text.tsx'
import { buttonVariants } from '#/components/ui/button.tsx'
import { topicLabel, useDirectory, type RegistrySkill } from '#/lib/directory.ts'
import { formatSkillSummary } from '#/lib/skill-summary.ts'

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
const full = new Intl.NumberFormat('en')
// UTC so the server and the browser render the same day.
const dateFormat = new Intl.DateTimeFormat('en', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

const authorLinkClass =
  'relative z-10 inline-flex max-w-[7rem] shrink-0 items-baseline font-normal text-muted-foreground transition-colors hover:text-foreground'

/**
 * What the card shows besides name and description. `source` (author + publish date + GitHub
 * stars) suits directory and topic listings; `topics` suits an author's page, where the author
 * is already known.
 */
export type SkillCardMeta = 'source' | 'topics'

const columnTracks: Record<SkillCardMeta, string> = {
  source:
    'md:grid-cols-[16rem_minmax(0,1fr)_5.5rem_4.5rem] lg:grid-cols-[17.5rem_minmax(0,1fr)_5.5rem_4.5rem]',
  topics: 'md:grid-cols-[13.5rem_minmax(0,1fr)_10.5rem] lg:grid-cols-[14.5rem_minmax(0,1fr)_12rem]',
}

/**
 * One row in the skill ledger: avatar + author/skill name, a single-line summary, and publish
 * date / stars (or topic links). The skill link stretches over the row; inner links sit above it
 * on `z-10`.
 */
export function SkillCard({
  skill,
  meta = 'source',
  query,
}: {
  skill: RegistrySkill
  meta?: SkillCardMeta
  query?: string
}) {
  const author = useDirectory().getAuthor(skill.sourceKey)
  const hasQuery = Boolean(query?.trim())
  const visibleTopics = skill.topics.slice(0, 2)
  const extraTopics = skill.topics.length - visibleTopics.length

  return (
    <article
      className={cn(
        'relative grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-lg px-2 py-2.5 text-sm transition-colors duration-150 ease-out before:pointer-events-none before:absolute before:inset-y-3 before:left-0 before:w-0.5 before:rounded-full before:bg-redline before:opacity-0 before:transition-opacity before:duration-150 hover:bg-card hover:ring-1 hover:ring-border hover:ring-inset focus-within:bg-card focus-within:ring-1 focus-within:ring-border focus-within:ring-inset hover:before:opacity-100 focus-within:before:opacity-100 motion-reduce:before:transition-none md:h-12 md:gap-4 md:px-3 md:py-0',
        columnTracks[meta],
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {meta === 'source' && author && <AuthorAvatar author={author} size="sm" />}
        <div className="flex min-w-0 items-baseline gap-1 text-[0.875rem] tracking-[-0.014em]">
          {meta === 'source' && (
            <>
              {author ? (
                <AuthorHoverLink author={author} className={authorLinkClass}>
                  <span className="truncate">{author.name}</span>
                </AuthorHoverLink>
              ) : (
                <Link
                  to="/authors/$author"
                  params={{ author: skill.sourceKey }}
                  className={authorLinkClass}
                >
                  <span className="truncate">{skill.user}</span>
                </Link>
              )}
              <span aria-hidden className="shrink-0 text-muted-foreground/50 select-none">
                /
              </span>
            </>
          )}
          <h3 className="min-w-0 truncate font-medium text-foreground">
            <Link
              to="/skills/$"
              params={{ _splat: skill.pathSlug }}
              className="outline-none after:absolute after:inset-0 focus-visible:underline focus-visible:decoration-redline focus-visible:underline-offset-4"
            >
              {skill.name}
            </Link>
          </h3>
        </div>
      </div>

      <p className="order-3 col-span-2 min-w-0 truncate text-[0.8125rem] leading-snug text-reading md:order-none md:col-span-1 md:text-[0.84375rem]">
        {hasQuery ? (
          <HighlightedText text={skill.description} query={query} windowAfter={44} leadChars={18} />
        ) : (
          formatSkillSummary(skill.description)
        )}
      </p>

      {meta === 'topics' ? (
        <div className="order-2 flex min-w-0 items-center justify-end gap-1.5 font-mono text-[0.6875rem] text-muted-foreground md:order-none">
          {visibleTopics.map((topic, index) => (
            <span key={topic} className="inline-flex min-w-0 items-center gap-1.5">
              {index > 0 && <span aria-hidden>·</span>}
              <Link
                to="/topics/$topic"
                params={{ topic }}
                className="relative z-10 truncate transition-colors hover:text-foreground"
              >
                {topicLabel(topic)}
              </Link>
            </span>
          ))}
          {extraTopics > 0 && <span className="shrink-0 tabular-nums">+{extraTopics}</span>}
        </div>
      ) : (
        <>
          <div className="hidden items-center md:flex">
            <time
              dateTime={new Date(skill.addedAt).toISOString()}
              title="First seen in the directory"
              className="truncate text-xs text-muted-foreground tabular-nums"
            >
              {dateFormat.format(skill.addedAt)}
            </time>
          </div>
          <div className="order-2 flex items-center justify-end text-xs text-muted-foreground md:order-none">
            {skill.stars !== undefined && (
              <a
                href={`https://github.com/${skill.user}/${skill.repo}`}
                target="_blank"
                rel="noreferrer"
                title={`${full.format(skill.stars)} stars on ${skill.user}/${skill.repo}`}
                aria-label={`${full.format(skill.stars)} GitHub stars`}
                className="relative z-10 inline-flex shrink-0 items-center gap-1 font-mono text-[0.75rem] tabular-nums transition-colors hover:text-foreground"
              >
                <HugeiconsIcon icon={StarIcon} aria-hidden className="size-3" />
                {compact.format(skill.stars)}
              </a>
            )}
          </div>
        </>
      )}
    </article>
  )
}

export function SkillGrid({
  skills,
  meta = 'source',
  query,
}: {
  skills: RegistrySkill[]
  meta?: SkillCardMeta
  query?: string
}) {
  if (skills.length === 0) {
    const trimmed = query?.trim()
    if (!trimmed) {
      return <p className="py-12 text-center text-muted-foreground">No skills match your search.</p>
    }
    return (
      <div className="flex flex-col items-center gap-4 border-t py-12 text-center">
        <div className="flex max-w-sm flex-col gap-1">
          <p className="text-sm font-medium text-foreground">No skills match “{trimmed}”.</p>
          <p className="text-sm text-muted-foreground">
            Ask Deft searches by intent and synonyms instead.
          </p>
        </div>
        <Link to="/ask" search={{ q: trimmed }} className={buttonVariants({ variant: 'default' })}>
          <HugeiconsIcon icon={SparklesIcon} data-icon="inline-start" aria-hidden />
          Ask Deft
          <HugeiconsIcon icon={ArrowRight02Icon} data-icon="inline-end" aria-hidden />
        </Link>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col">
      <div
        aria-hidden="true"
        className={cn(
          'hidden border-b border-border pb-2.5 text-xs font-medium text-muted-foreground md:grid md:items-center md:gap-4',
          columnTracks[meta],
        )}
      >
        <span>Skill</span>
        <span>Description</span>
        {meta === 'topics' ? (
          <span className="text-right">Topics</span>
        ) : (
          <>
            <span>Published</span>
            <span className="text-right">Stars</span>
          </>
        )}
      </div>
      <ul className="-mx-2 mt-1 flex flex-col md:-mx-3">
        {skills.map((skill) => (
          <li key={skill.pathSlug} data-slot="skill-ledger-item" className="relative">
            <SkillCard skill={skill} meta={meta} query={query} />
          </li>
        ))}
      </ul>
    </div>
  )
}
