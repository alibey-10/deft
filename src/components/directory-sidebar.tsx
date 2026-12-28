import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from 'react'
import { cn } from 'cn'
import { Link, useLocation } from '@tanstack/react-router'

import { AuthorAvatar } from '#/components/author-avatar.tsx'
import { SkillSearch } from '#/components/skill-search.tsx'
import { TabLine } from '#/components/tab-line.tsx'
import { ScrollArea } from '#/components/ui/scroll-area.tsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs.tsx'
import { SIDEBAR_FILTER_ID } from '#/hooks/use-nav-hotkeys.ts'
import { useDirectory } from '#/lib/directory.ts'
import { linkClass } from '#/lib/link-class.ts'

type SidebarTab = 'topics' | 'authors'

const TABS = [
  { value: 'topics', label: 'Topics' },
  { value: 'authors', label: 'Authors' },
] as const

/*
 * Two edges run down the panel: rows (their hover fill and selection frame) sit 8px in (`px-2`);
 * labels and counts sit 16px in (list `px-2` + row `px-2`), as do the filter's icon and key. The
 * filter's rule spans the whole panel.
 */
const rowClass =
  'group/row relative flex h-[30px] items-center gap-2 rounded-sm px-2 text-[0.84375rem] text-muted-foreground outline-none transition-colors duration-150 hover:bg-muted/60 hover:text-foreground focus-visible:bg-muted/60 focus-visible:text-foreground focus-visible:ring-1 focus-visible:ring-ring/60 data-[status=active]:font-medium data-[status=active]:text-foreground data-[status=active]:hover:bg-transparent'

/** Author rows stand taller than topic rows, so the avatars have air between them. */
const authorRowClass = cn(rowClass, 'h-12 gap-2.5')

function Count({ value }: { value: number }) {
  return (
    <span className="ml-auto shrink-0 font-mono text-[0.6875rem] text-muted-foreground/70 tabular-nums transition-colors group-hover/row:text-muted-foreground group-data-[status=active]/row:text-redline-ink">
      {value.toLocaleString('en')}
    </span>
  )
}

/** The label with the filter's match marked, so you can see why each row is still there. */
function Label({ text, needle }: { text: string; needle: string }) {
  const start = needle ? text.toLowerCase().indexOf(needle) : -1
  if (start < 0) return <span className="truncate">{text}</span>
  const end = start + needle.length
  return (
    <span className="truncate">
      {text.slice(0, start)}
      <mark className="rounded-xs bg-redline/15 text-foreground dark:bg-redline/20">
        {text.slice(start, end)}
      </mark>
      {text.slice(end)}
    </span>
  )
}

const corners = [
  '-top-[2px] -left-[2px]',
  '-top-[2px] -right-[2px]',
  '-bottom-[2px] -left-[2px]',
  '-bottom-[2px] -right-[2px]',
]

/** Where a list's frame last sat, and when it left (`Infinity` while it's still mounted). */
type FrameMemory = { top: number; releasedAt: number }

/**
 * The active row is marked the way a design tool marks a selection: a redline frame with corner
 * handles. Each list remembers where its frame sat (as an offset inside the list, so list scrolling
 * doesn't skew it), and a frame that takes over from one in the same commit slides in from there.
 * If the old frame left earlier (its row was filtered out), the new one just appears. The sidebar
 * is sticky, so viewport-based layout animation would be thrown off by the page scrolling on
 * navigation.
 */
function SelectionFrame({ memory }: { memory: RefObject<FrameMemory | null> }) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const frame = ref.current
    const row = frame?.parentElement
    const from = memory.current
    if (!frame || !row || !from || performance.now() - from.releasedAt > 50) return
    const distance = from.top - row.offsetTop
    if (distance === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    frame.animate([{ transform: `translateY(${distance}px)` }, { transform: 'translateY(0)' }], {
      duration: Math.min(260, 150 + Math.abs(distance) * 0.12),
      easing: 'cubic-bezier(0.2, 0, 0, 1)',
    })
    // Only on mount: this is the hand-off from the previous active row.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Stamp the moment this frame leaves, so the next one knows whether it's a direct hand-off.
  useLayoutEffect(
    () => () => {
      if (memory.current) memory.current.releasedAt = performance.now()
    },
    [memory],
  )

  // Keep the remembered position current as filtering moves the row around.
  useLayoutEffect(() => {
    const row = ref.current?.parentElement
    if (row) memory.current = { top: row.offsetTop, releasedAt: Infinity }
  })

  return (
    <span
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 border border-redline/90 bg-redline/[0.06] dark:bg-redline/[0.07]"
    >
      {corners.map((position) => (
        <span
          key={position}
          className={`absolute size-[5px] border border-redline bg-background ${position}`}
        />
      ))}
    </span>
  )
}

/** A group's title. Weight and space set it apart: the column has enough hairlines above. */
function SectionLabel({ title, first = false }: { title: string; first?: boolean }) {
  return (
    <p
      className={cn(
        'px-2 pb-1.5 text-[0.8125rem] font-semibold text-foreground',
        first ? 'pt-1' : 'pt-6',
      )}
    >
      {title}
    </p>
  )
}

/** Moves focus between the rows of a list, wrapping at both ends. */
function focusRow(list: HTMLElement | null, step: 1 | -1 | 'first') {
  const rows = [...(list?.querySelectorAll<HTMLAnchorElement>('a[href]') ?? [])]
  if (rows.length === 0) return
  if (step === 'first') return rows[0].focus()
  const index = rows.indexOf(document.activeElement as HTMLAnchorElement)
  rows[(index + step + rows.length) % rows.length].focus()
}

/** Scrolls the active row to the middle of the list if it's out of view (e.g. a deep link). */
function useActiveRowInView(list: RefObject<HTMLDivElement | null>, deps: unknown[]) {
  useEffect(() => {
    const viewport = list.current?.closest<HTMLElement>('[data-slot=scroll-area-viewport]')
    const row = list.current?.querySelector<HTMLElement>('[data-status=active]')
    if (!viewport || !row) return
    const top = row.offsetTop
    const outOfView =
      top < viewport.scrollTop ||
      top + row.offsetHeight > viewport.scrollTop + viewport.clientHeight
    if (outOfView) viewport.scrollTop = top - (viewport.clientHeight - row.offsetHeight) / 2
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

export function DirectorySidebar() {
  const pathname = useLocation({ select: (location) => location.pathname })
  const routeTab: SidebarTab = pathname.startsWith('/authors') ? 'authors' : 'topics'
  const [tab, setTab] = useState<SidebarTab>(routeTab)
  const [hovered, setHovered] = useState<0 | 1>()
  const [query, setQuery] = useState('')
  const { authors, topicsWithSkills } = useDirectory()
  const topicGroups = [
    { title: 'Design engineering', items: topicsWithSkills.filter((t) => t.isDesignCore) },
    { title: 'Frameworks & libraries', items: topicsWithSkills.filter((t) => !t.isDesignCore) },
  ]

  const topicsList = useRef<HTMLDivElement>(null)
  const authorsList = useRef<HTMLDivElement>(null)
  const topicsFrame = useRef<FrameMemory | null>(null)
  const authorsFrame = useRef<FrameMemory | null>(null)

  // Follow the route when navigating between topic and author pages.
  useEffect(() => {
    if (pathname.startsWith('/topics') || pathname.startsWith('/authors')) setTab(routeTab)
  }, [pathname, routeTab])

  useActiveRowInView(tab === 'topics' ? topicsList : authorsList, [tab, pathname])

  const needle = query.trim().toLowerCase()
  const matches = (...values: string[]) =>
    !needle || values.some((value) => value.toLowerCase().includes(needle))

  const filteredGroups = topicGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((t) => matches(t.label, t.slug)),
    }))
    .filter((group) => group.items.length > 0)
  const filteredAuthors = authors.filter((a) => matches(a.name, ...a.repos))

  const activeList = tab === 'topics' ? topicsList : authorsList

  // ↓ from the filter enters the list, Enter opens the first match, ↑/↓ walk the rows.
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    const inFilter = target.id === SIDEBAR_FILTER_ID
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!inFilter && !activeList.current?.contains(target)) return
      event.preventDefault()
      if (inFilter) focusRow(activeList.current, 'first')
      else focusRow(activeList.current, event.key === 'ArrowDown' ? 1 : -1)
    } else if (event.key === 'Enter' && inFilter && needle) {
      const first = activeList.current?.querySelector<HTMLAnchorElement>('a[href]')
      if (first) {
        event.preventDefault()
        first.click()
      }
    }
  }

  const clear = () => {
    setQuery('')
    document.getElementById(SIDEBAR_FILTER_ID)?.focus()
  }

  return (
    <div className="directory-scroll flex h-full min-h-0 flex-col" onKeyDown={onKeyDown}>
      <Tabs
        value={tab}
        onValueChange={(value) => setTab(value as SidebarTab)}
        className="min-h-0 flex-1"
      >
        <TabsList variant="plain" aria-label="Browse by" className="w-full">
          <TabLine active={tab === 'topics' ? 0 : 1} hovered={hovered} />
          {TABS.map(({ value, label }, index) => (
            <TabsTrigger
              key={value}
              value={value}
              // Only a mouse hovers: a tap would leave the line lifted after it.
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setHovered(index === 0 ? 0 : 1)
              }}
              onPointerLeave={() => setHovered(undefined)}
              // Reached with the keyboard, a closed tab answers as it does to the pointer.
              onFocus={(event) => {
                if (event.currentTarget.matches(':focus-visible')) setHovered(index === 0 ? 0 : 1)
              }}
              onBlur={() => setHovered(undefined)}
            >
              {/* The margin centers the label in its tab, which runs out to the panel's side. */}
              <span
                className={cn(
                  'px-1.5 group-focus-visible/tab:text-foreground',
                  index === 0 ? 'mr-2.5' : 'ml-2.5',
                )}
              >
                {label}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="tab-panel -mt-2 flex min-h-0 flex-1 flex-col">
          <SkillSearch
            id={SIDEBAR_FILTER_ID}
            value={query}
            onChange={setQuery}
            size="sm"
            variant="underline"
            className="h-10 px-4"
            placeholder={tab === 'topics' ? 'Filter topics…' : 'Filter authors…'}
            hotkey="T"
          />

          <TabsContent value="topics" className="min-h-0">
            <ScrollArea className="h-full">
              <div ref={topicsList} className="relative px-2 pt-2 pb-4">
                {filteredGroups.map((group, groupIndex) => (
                  <div key={group.title} className="flex flex-col">
                    <SectionLabel title={group.title} first={groupIndex === 0} />
                    {group.items.map((topic) => (
                      <Link
                        key={topic.slug}
                        to="/topics/$topic"
                        params={{ topic: topic.slug }}
                        className={rowClass}
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && <SelectionFrame memory={topicsFrame} />}
                            <Label text={topic.label} needle={needle} />
                            <Count value={topic.count} />
                          </>
                        )}
                      </Link>
                    ))}
                  </div>
                ))}
                {filteredGroups.length === 0 && <EmptyFilter query={query} onClear={clear} />}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="authors" className="min-h-0">
            <ScrollArea className="h-full">
              <div ref={authorsList} className="relative flex flex-col px-2 pt-2 pb-4">
                {filteredAuthors.map((author) => (
                  <Link
                    key={author.key}
                    to="/authors/$author"
                    params={{ author: author.key }}
                    className={authorRowClass}
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && <SelectionFrame memory={authorsFrame} />}
                        <AuthorAvatar author={author} size="md" />
                        <Label text={author.name} needle={needle} />
                        <Count value={author.skills.length} />
                      </>
                    )}
                  </Link>
                ))}
                {filteredAuthors.length === 0 && <EmptyFilter query={query} onClear={clear} />}
              </div>
            </ScrollArea>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}

function EmptyFilter({ query, onClear }: { query: string; onClear: () => void }) {
  return (
    <div className="flex flex-col items-center gap-2 px-2 py-8 text-center">
      <p className="text-[0.8125rem] text-muted-foreground">
        Nothing matches <span className="text-foreground">“{query.trim()}”</span>
      </p>
      <button
        type="button"
        onClick={onClear}
        className={cn(
          linkClass,
          'rounded-sm px-1.5 py-0.5 text-[0.8125rem] text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring/60 focus-visible:outline-none',
        )}
      >
        Clear filter
      </button>
    </div>
  )
}
