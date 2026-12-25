import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { convexQuery } from '@convex-dev/react-query'
import { useQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { usePaginatedQuery } from 'convex/react'

import { api } from '../../../convex/_generated/api'
import { AuthorAvatar } from '#/components/author-avatar.tsx'
import { AuthorHoverLink } from '#/components/author-hover-card.tsx'
import { PageWithPicks } from '#/components/page-with-picks.tsx'
import { PageIntro } from '#/components/site-header.tsx'
import { SkillGrid } from '#/components/skill-card.tsx'
import { SkillSearch, validateSkillSearch } from '#/components/skill-search.tsx'
import { SKILLS_SEARCH_ID, useSkillsSearchHotkey } from '#/hooks/use-nav-hotkeys.ts'
import { useDirectory, type Author, type RegistrySkill, type TopicSlug } from '#/lib/directory.ts'

const PAGE_SIZE = 20
const count = new Intl.NumberFormat('en')

/** The first page, fetched in the loader so the server can render it. */
const firstPageQuery = (q: string) =>
  convexQuery(api.directory.list, {
    paginationOpts: { numItems: PAGE_SIZE, cursor: null },
    q: q || undefined,
  })

export const Route = createFileRoute('/skills/')({
  validateSearch: validateSkillSearch,
  head: () => ({
    meta: [
      { title: 'All UI & design skills - Deft' },
      {
        name: 'description',
        content:
          'Search every UI and design skill for coding agents on Deft. Read each SKILL.md in full, see who wrote it, and copy its install command.',
      },
    ],
  }),
  // Only the initial load waits for the first page. Typing a search fetches in the component,
  // keeping the previous results on screen, so the input never waits on the network.
  loader: async ({ context, location }) => {
    const { q = '' } = location.search as { q?: string }
    await context.queryClient.ensureQueryData(firstPageQuery(q))
  },
  component: SkillsPage,
})

/**
 * The list as it was last on screen. Coming back to the page starts from it, so every row that had
 * loaded is there at once and the scroll position can be restored. Only set in the browser.
 */
let lastList: { q: string; skills: RegistrySkill[] } | undefined

function SkillsPage() {
  const { q = '' } = Route.useSearch()
  const navigate = Route.useNavigate()
  useSkillsSearchHotkey()
  const [remembered] = useState(() => lastList)
  const restored = remembered?.q === q ? remembered.skills : undefined
  const { results, status, loadMore } = usePaginatedQuery(
    api.directory.list,
    { q: q || undefined },
    { initialNumItems: Math.max(PAGE_SIZE, restored?.length ?? 0) },
  )
  const loading = status === 'LoadingFirstPage'
  // `usePaginatedQuery` only runs in the browser: show the loader's first page until it loads.
  // Disabled afterwards so it doesn't hold a second subscription to the same page.
  const firstPage = useQuery({ ...firstPageQuery(q), enabled: loading }).data?.page
  const loaded = useStickyValue(loading ? firstPage : results, loading && !firstPage)
  // Until as many rows have loaded again, so the page never gets shorter under the reader.
  const shown =
    restored && status !== 'Exhausted' && (loaded?.length ?? 0) < restored.length
      ? restored
      : loaded

  useEffect(() => {
    if (shown) lastList = { q, skills: shown }
  }, [q, shown])

  const sentinel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = sentinel.current
    if (!node || status !== 'CanLoadMore') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) loadMore(PAGE_SIZE)
      },
      { rootMargin: '600px 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [status, loadMore])

  return (
    <PageWithPicks>
      <Intro />

      <section aria-label="All skills" className="flex flex-col gap-6">
        <SkillSearch
          id={SKILLS_SEARCH_ID}
          value={q}
          hotkey="/"
          onChange={(value) =>
            navigate({ search: value ? { q: value } : {}, replace: true, resetScroll: false })
          }
        />
        <div aria-busy={loading || status === 'LoadingMore'} className="flex flex-col gap-4">
          <SkillGrid skills={shown ?? []} query={q} />
          <div ref={sentinel} aria-hidden />
          {status === 'LoadingMore' && (
            <p className="py-4 text-center text-sm text-muted-foreground">Loading more skills…</p>
          )}
        </div>
      </section>
    </PageWithPicks>
  )
}

const FEATURED_AUTHORS = 20
/** Always shown in the intro's author row, after the most-starred authors. */
const PINNED_AUTHORS = ['emilkowalski']
/** Never shown in the intro's author row, whatever their stars. */
const UNFEATURED_AUTHORS = ['addyosmani']
const topStars = (author: Author) => Math.max(0, ...author.skills.map((skill) => skill.stars ?? 0))

/** Says what the directory is for and who wrote what's in it, then gets out of the way. */
function Intro() {
  const { authors, getAuthor } = useDirectory()
  const pinned = PINNED_AUTHORS.map(getAuthor).filter((author) => author !== undefined)
  // Mostly the authors whose repos have the most GitHub stars: names a visitor is likely to know.
  const featured = [
    ...authors
      .filter((a) => !PINNED_AUTHORS.includes(a.key) && !UNFEATURED_AUTHORS.includes(a.key))
      .sort((a, b) => topStars(b) - topStars(a))
      .slice(0, FEATURED_AUTHORS - pinned.length),
    ...pinned,
  ]

  return (
    <PageIntro
      hero
      title={
        <>
          Agent skills for <HeadlineTopics />
        </>
      }
      description="End AI slop with design skills that teach your agent interface craft."
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 pt-4">
        <div
          data-slot="featured-authors"
          className="w-72 max-w-full overflow-hidden py-1"
          style={{ '--count': featured.length } as CSSProperties}
        >
          {/* Two identical lists side by side; the track slides by one list's width and loops. */}
          <div data-slot="featured-authors-track" className="flex w-max">
            {[0, 1].map((copy) => (
              <ul
                key={copy}
                aria-label={copy === 0 ? 'Featured authors' : undefined}
                aria-hidden={copy === 1 || undefined}
                inert={copy === 1}
                className="flex shrink-0 items-center gap-4.5 pr-4.5"
              >
                {featured.map((author) => (
                  <li key={author.key}>
                    <AuthorHoverLink author={author} className="block rounded-full">
                      <AuthorAvatar author={author} size="md" />
                      <span className="sr-only">{author.name}</span>
                    </AuthorHoverLink>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
        <Link
          to="/authors"
          className="text-sm text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
        >
          {count.format(authors.length - featured.length)} more
        </Link>
      </div>
    </PageIntro>
  )
}

/**
 * The headline's last word, in the order it cycles: craft first, then platforms. Worded to finish
 * "Agent skills for …"; a topic only shows while it has skills.
 */
const HEADLINE_TOPICS: Array<[TopicSlug, string]> = [
  ['motion', 'motion'],
  ['taste', 'taste'],
  ['web-design', 'web design'],
  ['typography', 'typography'],
  ['accessibility', 'accessibility'],
  ['color', 'color'],
  ['illustrations', 'illustrations'],
  ['interaction', 'interaction'],
  ['systems', 'design systems'],
  ['performance', 'performance'],
  ['3d', '3D'],
]
const HEADLINE_TOPIC_MS = 2800

/**
 * Finishes the headline with one real topic at a time, each a link to its skills. Every word
 * sits in the same grid cell, so the line keeps the widest word's width and nothing shifts as
 * they change. Holds still under the pointer or keyboard focus, and while the tab is hidden.
 */
function HeadlineTopics() {
  const { topicsWithSkills } = useDirectory()
  const counts = new Map(topicsWithSkills.map((topic) => [topic.slug, topic.count]))
  const items = HEADLINE_TOPICS.filter(([slug]) => counts.get(slug)).map(([slug, word]) => ({
    slug,
    word,
  }))
  const [active, setActive] = useState(0)
  const paused = useRef(false)

  useEffect(() => {
    if (items.length < 2) return
    const timer = setInterval(() => {
      if (paused.current || document.hidden) return
      setActive((index) => (index + 1) % items.length)
    }, HEADLINE_TOPIC_MS)
    return () => clearInterval(timer)
  }, [items.length])

  const hold = (value: boolean) => () => {
    paused.current = value
  }

  return (
    <span
      data-slot="headline-topics"
      className="inline-grid justify-items-start"
      onPointerEnter={hold(true)}
      onPointerLeave={hold(false)}
      onFocus={hold(true)}
      onBlur={hold(false)}
    >
      {items.map((item, index) => {
        const state =
          index === active
            ? 'active'
            : index === (active - 1 + items.length) % items.length
              ? 'exiting'
              : 'idle'
        return (
          <Link
            key={item.slug}
            to="/topics/$topic"
            params={{ topic: item.slug }}
            data-state={state}
            aria-hidden={state !== 'active' || undefined}
            inert={state !== 'active'}
            className="group/topic [grid-area:1/1] whitespace-nowrap outline-none"
          >
            <span className="underline decoration-foreground/15 decoration-[length:0.04em] underline-offset-[0.22em] transition-[text-decoration-color] group-hover/topic:decoration-foreground/60 group-focus-visible/topic:decoration-redline">
              {item.word}
            </span>
          </Link>
        )
      })}
    </span>
  )
}

/** Keeps showing the last value while `stale` is true, e.g. old results while a search loads. */
function useStickyValue(value: RegistrySkill[] | undefined, stale: boolean) {
  const last = useRef(value)
  if (!stale) last.current = value
  return last.current
}
