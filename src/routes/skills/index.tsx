import { useEffect, useRef, useState } from 'react'
import { cn } from 'cn'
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
import { UrlSkillSearch, validateSkillSearch } from '#/components/skill-search.tsx'
import { buttonVariants } from '#/components/ui/button.tsx'
import { SKILLS_SEARCH_ID, useSkillsSearchHotkey } from '#/hooks/use-nav-hotkeys.ts'
import { useDirectory, type Author, type RegistrySkill, type TopicSlug } from '#/lib/directory.ts'
import { linkClass } from '#/lib/link-class.ts'
import { breadcrumbs, pageHead } from '#/lib/page-head.ts'

const PAGE_SIZE = 20
/** Scroll distance, in px, over which the stuck search field's shadow comes in. */
const SHADOW_RAMP = 48

const validateSkillsListSearch = (
  search: Record<string, unknown>,
): { q?: string; page?: number } => {
  const { q } = validateSkillSearch(search)
  const rawPage = Number(search.page)
  const page = Number.isInteger(rawPage) && rawPage >= 2 ? rawPage : undefined
  return { ...(q ? { q } : {}), ...(page ? { page } : {}) }
}

/** The first page, fetched in the loader so the server can render it. */
const firstPageQuery = (q: string) =>
  convexQuery(api.directory.list, {
    paginationOpts: { numItems: PAGE_SIZE, cursor: null },
    q: q || undefined,
  })

export const Route = createFileRoute('/skills/')({
  validateSearch: validateSkillsListSearch,
  head: ({ match }) =>
    pageHead({
      title: 'Browse UI & Design Skills for Coding Agents | Deft',
      description:
        'Search every UI and design skill for coding agents on Deft. Read each SKILL.md in full, see who wrote it, and copy its install command.',
      path: match.search.page ? `/skills?page=${match.search.page}` : '/skills',
      robots: match.search.q || match.search.page ? 'noindex, follow' : undefined,
      structuredData: [breadcrumbs([{ name: 'Skills', path: '/skills' }])],
    }),
  // Only the initial load waits for the first page. Typing a search fetches in the component,
  // keeping the previous results on screen, so the input never waits on the network.
  loader: async ({ context, location }) => {
    const { q = '', page } = location.search as { q?: string; page?: number }
    if (!page) await context.queryClient.ensureQueryData(firstPageQuery(q))
  },
  component: SkillsPage,
})

/**
 * The list as it was last on screen. Coming back to the page starts from it, so every row that had
 * loaded is there at once and the scroll position can be restored. Only set in the browser.
 */
let lastList: { q: string; skills: RegistrySkill[] } | undefined

function SkillsPage() {
  const { q = '', page } = Route.useSearch()
  const navigate = Route.useNavigate()
  const { allSkills } = useDirectory()
  useSkillsSearchHotkey()
  const [remembered] = useState(() => lastList)
  const restored = remembered?.q === q ? remembered.skills : undefined
  const { results, status, loadMore } = usePaginatedQuery(
    api.directory.list,
    !q && page ? 'skip' : { q: q || undefined },
    { initialNumItems: Math.max(PAGE_SIZE, restored?.length ?? 0) },
  )
  const loading = status === 'LoadingFirstPage'
  // `usePaginatedQuery` only runs in the browser: show the loader's first page until it loads.
  // Disabled afterwards so it doesn't hold a second subscription to the same page.
  const firstPage = useQuery({ ...firstPageQuery(q), enabled: !page && loading }).data?.page
  const loaded = useStickyValue(loading ? firstPage : results, loading && !firstPage)
  // Until as many rows have loaded again, so the page never gets shorter under the reader.
  const shown =
    restored && status !== 'Exhausted' && (loaded?.length ?? 0) < restored.length
      ? restored
      : loaded

  useEffect(() => {
    if (!page && shown) lastList = { q, skills: shown }
  }, [page, q, shown])

  const isStaticPage = !q && page !== undefined
  const sortedAll = isStaticPage
    ? [...allSkills].sort((a, b) => b.addedAt - a.addedAt || a.name.localeCompare(b.name))
    : []
  const totalPages = Math.max(1, Math.ceil(allSkills.length / PAGE_SIZE))
  const currentPage = page ?? 1
  const pageSkills = isStaticPage
    ? sortedAll.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    : (shown ?? [])

  const sentinel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (isStaticPage) return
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
  }, [isStaticPage, status, loadMore])

  const section = useRef<HTMLElement>(null)
  const field = useRef<HTMLDivElement>(null)
  /** How far, in px, the list has scrolled under the stuck field. */
  const scrolledUnder = () =>
    section.current && field.current
      ? field.current.getBoundingClientRect().top - section.current.getBoundingClientRect().top
      : 0
  /** Searching from down the list brings the new results' first row up under the stuck field. */
  const scrollToResults = () => {
    const past = scrolledUnder()
    if (past > 0) window.scrollBy({ top: -past, behavior: 'instant' })
  }

  // The field's shadow comes in as the list starts to pass under it. The 8px is the section's top
  // padding while a search is on, when the field is at rest.
  useEffect(() => {
    let shown = ''
    const update = () => {
      const strength = Math.min(1, Math.max(0, (scrolledUnder() - 8) / SHADOW_RAMP)).toFixed(3)
      if (strength === shown) return
      shown = strength
      field.current?.style.setProperty('--strength', strength)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <PageWithPicks>
      {/* Folds away while a search is on, so its results start under the field. */}
      <div
        inert={Boolean(q)}
        className={cn(
          'grid transition-[grid-template-rows,opacity,visibility] duration-200 ease-out motion-reduce:transition-none',
          q ? 'invisible grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr]',
        )}
      >
        <div className="min-h-0 overflow-clip [overflow-clip-margin:0.25rem]">
          <Intro headingAs={q ? 'p' : 'h1'} />
        </div>
      </div>
      {q && <h1 className="sr-only">Design skills matching “{q}”</h1>}

      {/* Without the intro, the field takes the page's top line. */}
      <section
        ref={section}
        aria-label="All skills"
        className={cn(
          'flex flex-col gap-6 transition-[padding] duration-200 ease-out motion-reduce:transition-none',
          q && 'lg:pt-2',
        )}
      >
        {/* Rows sink as they scroll under the field (styles.css), so it's opaque and covers the gap up
            to the header too. From `md` it's as wide as a row's hover, and its icon lines up with
            the avatars. */}
        <div
          ref={field}
          data-slot="skills-search"
          className="sticky top-18 z-16 rounded-lg before:pointer-events-none before:absolute before:-inset-x-4 before:-top-4 before:bottom-2 before:-z-10 before:bg-background md:-mx-3 md:before:-inset-x-1"
        >
          <UrlSkillSearch
            id={SKILLS_SEARCH_ID}
            value={q}
            hotkey="/"
            onChange={(value) => {
              scrollToResults()
              void navigate({
                search: value ? { q: value } : {},
                replace: true,
                resetScroll: false,
              })
            }}
            className="bg-card md:px-3"
          />
        </div>
        <div
          aria-busy={!isStaticPage && (loading || status === 'LoadingMore')}
          data-slot="skills-list"
          // Links reached with the keyboard stop below the stuck field, clear of the sinking rows.
          className="flex flex-col gap-4 [&_a]:scroll-mt-40"
        >
          <SkillGrid skills={pageSkills} query={q} />
          {!isStaticPage && <div ref={sentinel} aria-hidden />}
          {!isStaticPage && status === 'LoadingMore' && (
            <p className="py-4 text-center text-sm text-muted-foreground">Loading more skills…</p>
          )}
          {!q && !isStaticPage && allSkills.length > PAGE_SIZE && status !== 'Exhausted' && (
            <Link
              to="/skills"
              search={{ page: 2 }}
              className={cn(buttonVariants({ variant: 'outline' }), 'self-center')}
            >
              Next page
            </Link>
          )}
          {isStaticPage && (
            <nav aria-label="Pagination" className="flex items-center justify-center gap-3 pt-2">
              {currentPage > 1 && (
                <Link
                  to="/skills"
                  search={currentPage === 2 ? {} : { page: currentPage - 1 }}
                  className={buttonVariants({ variant: 'outline' })}
                >
                  Previous page
                </Link>
              )}
              <span className="text-sm text-muted-foreground tabular-nums">
                Page {currentPage} of {totalPages}
              </span>
              {currentPage < totalPages && (
                <Link
                  to="/skills"
                  search={{ page: currentPage + 1 }}
                  className={buttonVariants({ variant: 'outline' })}
                >
                  Next page
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>
    </PageWithPicks>
  )
}

const FEATURED_AUTHORS = 7
/** Always shown in the intro's author row, after the most-starred authors. */
const PINNED_AUTHORS = ['emilkowalski']
/** Never shown in the intro's author row, whatever their stars. */
const UNFEATURED_AUTHORS = ['addyosmani']
const topStars = (author: Author) => Math.max(0, ...author.skills.map((skill) => skill.stars ?? 0))

/** Says what the directory is for and who wrote what's in it, then gets out of the way. */
function Intro({ headingAs = 'h1' }: { headingAs?: 'h1' | 'p' }) {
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
      headingAs={headingAs}
      title={
        <>
          Design skills for <HeadlineTopics />
        </>
      }
      description="End AI slop with skills that teach your agent interface craft."
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 pt-4">
        <ul aria-label="Featured authors" className="flex items-center gap-4.5">
          {featured.map((author) => (
            // A phone drops two of them, so the link stays on the same line.
            <li key={author.key} className="max-sm:nth-4:hidden max-sm:nth-5:hidden">
              <AuthorHoverLink author={author} className="block rounded-full">
                <AuthorAvatar author={author} size="md" />
                <span className="sr-only">{author.name}</span>
              </AuthorHoverLink>
            </li>
          ))}
        </ul>
        <Link to="/authors" className={cn(linkClass, 'text-sm text-foreground')}>
          All authors
        </Link>
      </div>
    </PageIntro>
  )
}

/**
 * The headline's last word, in the order it cycles: craft first, then platforms. Worded to finish
 * "Design skills for …"; a topic only shows while it has skills.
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
  const items: Array<{ slug: TopicSlug | null; word: string }> = [
    { slug: null, word: 'coding agents' },
    ...HEADLINE_TOPICS.filter(([slug]) => counts.get(slug)).map(([slug, word]) => ({
      slug,
      word,
    })),
  ]
  const [mounted, setMounted] = useState(false)
  const [active, setActive] = useState(0)
  const paused = useRef(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted || items.length < 2) return
    const timer = setInterval(() => {
      if (paused.current || document.hidden) return
      setActive((index) => (index + 1) % items.length)
    }, HEADLINE_TOPIC_MS)
    return () => clearInterval(timer)
  }, [mounted, items.length])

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
      {(mounted ? items : items.slice(0, 1)).map((item, index) => {
        const state =
          index === active
            ? 'active'
            : index === (active - 1 + items.length) % items.length
              ? 'exiting'
              : 'idle'
        if (item.slug === null) {
          return (
            <span
              key="coding-agents"
              data-state={state}
              aria-hidden={state !== 'active' || undefined}
              className="[grid-area:1/1] whitespace-nowrap"
            >
              {item.word}
            </span>
          )
        }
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
