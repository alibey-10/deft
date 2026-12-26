import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, Search01Icon, Tag01Icon } from '@hugeicons/core-free-icons'

import { AuthorAvatar } from '#/components/author-avatar.tsx'
import { HighlightedText } from '#/components/highlighted-text.tsx'
import { Button } from '#/components/ui/button.tsx'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from '#/components/ui/command.tsx'
import { Tabs, TabsList, TabsTrigger } from '#/components/ui/tabs.tsx'
import { topicLabel, useDirectory } from '#/lib/directory.ts'
import { createSearchMatcher, type SearchableEntry } from '#/lib/highlight-text.ts'

const TABS = [
  { value: 'skills', label: 'Skills' },
  { value: 'authors', label: 'Authors' },
  { value: 'topics', label: 'Topics' },
] as const

type Tab = (typeof TABS)[number]['value']

/** How many of the newest skills the Skills tab lists before anything is typed. */
const RECENT_SKILLS = 20

/** Keeps the entries that match `search`, best match first (all of them, unsorted, when empty). */
function rank<T>(entries: T[], search: string, toEntry: (entry: T) => SearchableEntry): T[] {
  const query = search.trim()
  if (!query) return entries
  const scoreEntry = createSearchMatcher(query)
  return entries
    .map((entry) => ({ entry, score: scoreEntry(toEntry(entry)) }))
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((match) => match.entry)
}

/** ⌘K / Ctrl+K palette for jumping to a skill, author or topic, one tab per kind. */
export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState<Tab>('skills')
  const skipFinalFocus = useRef(false)
  const navigate = useNavigate()
  const { allSkills, authors, topicsWithSkills, getAuthor } = useDirectory()

  useEffect(() => {
    if (open) skipFinalFocus.current = false
  }, [open])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  const onOpenChange = (next: boolean) => {
    setOpen(next)
    if (!next) setSearch('')
  }

  const go = (to: () => void) => {
    skipFinalFocus.current = true
    onOpenChange(false)
    to()
  }

  const skillResults = rank(allSkills, search, (skill) => ({
    value: skill.name,
    keywords: [skill.user, skill.repo, ...skill.topics.map(topicLabel)],
    description: skill.description,
  }))
  const trimmedSearch = search.trim()
  const searching = trimmedSearch !== ''
  const emptySkillSearch = tab === 'skills' && searching && skillResults.length === 0
  const askDeft = () => go(() => navigate({ to: '/ask', search: { q: trimmedSearch } }))
  // Newest additions to the directory (approval time, see `convex/directory.ts`).
  const recentSkills = [...allSkills].sort((a, b) => b.addedAt - a.addedAt).slice(0, RECENT_SKILLS)
  const authorResults = rank(authors, search, (author) => ({
    value: author.name,
    keywords: author.repos,
  }))
  const topicResults = rank(topicsWithSkills, search, (topic) => ({
    value: topic.label,
    keywords: [topic.slug],
    description: topic.description,
  }))
  const counts: Record<Tab, number> = {
    skills: skillResults.length,
    authors: authorResults.length,
    topics: topicResults.length,
  }

  const skillRows = (searching ? skillResults : recentSkills).map((skill) => {
    const author = getAuthor(skill.sourceKey)
    return (
      <CommandItem
        key={skill.pathSlug}
        value={`skill ${skill.pathSlug}`}
        className="items-start"
        onSelect={() => go(() => navigate({ to: '/skills/$', params: { _splat: skill.pathSlug } }))}
      >
        {author && <AuthorAvatar author={author} size="sm" />}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <span className="truncate font-medium">{skill.name}</span>
            <CommandShortcut variant="meta">{skill.user}</CommandShortcut>
          </div>
          <p className="line-clamp-1 text-xs text-muted-foreground">
            <HighlightedText
              text={skill.description.replaceAll('`', '')}
              query={trimmedSearch}
              windowAfter={45}
              leadChars={22}
            />
          </p>
        </div>
      </CommandItem>
    )
  })

  // Tab / Shift+Tab cycles the tabs without leaving the search field.
  // Enter on an empty Skills search hands the query off to Ask Deft.
  const onKeyDown = (event: ReactKeyboardEvent) => {
    if (event.key === 'Tab') {
      event.preventDefault()
      const index = TABS.findIndex((t) => t.value === tab)
      const step = event.shiftKey ? -1 : 1
      setTab(TABS[(index + step + TABS.length) % TABS.length].value)
      return
    }
    if (
      event.key === 'Enter' &&
      emptySkillSearch &&
      !event.nativeEvent.isComposing &&
      !event.defaultPrevented
    ) {
      event.preventDefault()
      askDeft()
    }
  }

  return (
    <>
      <Button
        variant="field"
        size="sm"
        onClick={() => setOpen(true)}
        aria-label="Search skills, authors and topics"
        className="justify-start min-[75rem]:w-56"
      >
        <HugeiconsIcon icon={Search01Icon} data-icon="inline-start" aria-hidden />
        {/* The header has no room for the word until 75rem. */}
        <span className="hidden min-[75rem]:inline">Search…</span>
        <kbd className="ml-auto rounded border border-border px-1 font-sans text-xs text-muted-foreground">
          ⌘K
        </kbd>
      </Button>

      <CommandDialog
        open={open}
        onOpenChange={onOpenChange}
        title="Search"
        description="Search skills, authors and topics"
        className="sm:max-w-2xl"
        finalFocus={() => !skipFinalFocus.current}
      >
        {/* Filtering happens above so each tab can show its match count. */}
        <Command shouldFilter={false} onKeyDown={onKeyDown}>
          <CommandInput
            placeholder="Search skills, authors and topics…"
            value={search}
            onValueChange={setSearch}
          />

          <Tabs
            value={tab}
            onValueChange={(value) => setTab(value as Tab)}
            className="mx-1 mt-3 mb-3"
          >
            <TabsList className="w-full">
              {TABS.map((t) => (
                <TabsTrigger key={t.value} value={t.value}>
                  {t.label}
                  {searching && (
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {counts[t.value]}
                    </span>
                  )}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {/* Keyed by tab so the highlight resets to the first result on switch. */}
          <CommandList key={tab} className="mx-1">
            <CommandEmpty>
              {tab === 'skills' && searching ? (
                <div className="flex flex-col items-center gap-3.5 py-2 text-center">
                  <div className="flex flex-col gap-1">
                    <p className="font-medium text-foreground">
                      No skills match “{trimmedSearch}”.
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Ask Deft searches by intent and synonyms instead.
                    </p>
                  </div>
                  <Button size="sm" onClick={askDeft}>
                    Ask Deft
                    <HugeiconsIcon icon={ArrowRight02Icon} data-icon="inline-end" aria-hidden />
                  </Button>
                </div>
              ) : (
                <>
                  No {tab} match “{trimmedSearch}”.
                </>
              )}
            </CommandEmpty>

            {tab === 'skills' &&
              (searching ? (
                skillRows
              ) : (
                <CommandGroup heading="Recently added">{skillRows}</CommandGroup>
              ))}

            {tab === 'authors' &&
              authorResults.map((author) => (
                <CommandItem
                  key={author.key}
                  value={`author ${author.key}`}
                  onSelect={() =>
                    go(() => navigate({ to: '/authors/$author', params: { author: author.key } }))
                  }
                >
                  <AuthorAvatar author={author} size="sm" />
                  <span className="truncate">{author.name}</span>
                  <CommandShortcut variant="meta">
                    {author.skills.length} {author.skills.length === 1 ? 'skill' : 'skills'}
                  </CommandShortcut>
                </CommandItem>
              ))}

            {tab === 'topics' &&
              topicResults.map((topic) => (
                <CommandItem
                  key={topic.slug}
                  value={`topic ${topic.slug}`}
                  className="items-start"
                  onSelect={() =>
                    go(() => navigate({ to: '/topics/$topic', params: { topic: topic.slug } }))
                  }
                >
                  <HugeiconsIcon icon={Tag01Icon} className="mt-0.5" aria-hidden />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-medium">{topic.label}</span>
                      <CommandShortcut variant="meta">
                        {topic.count} {topic.count === 1 ? 'skill' : 'skills'}
                      </CommandShortcut>
                    </div>
                    <p className="line-clamp-1 text-xs text-muted-foreground">
                      <HighlightedText
                        text={topic.description}
                        query={trimmedSearch}
                        windowAfter={45}
                        leadChars={22}
                      />
                    </p>
                  </div>
                </CommandItem>
              ))}
          </CommandList>

          <div className="mx-1 mt-2 flex items-center gap-4 border-t px-3 pt-3 pb-1 text-xs text-muted-foreground">
            {emptySkillSearch && (
              <span className="flex items-center gap-1.5">
                Ask Deft
                <kbd className="rounded border px-1 font-sans">Enter</kbd>
              </span>
            )}
            <span className="flex items-center gap-1.5">
              Switch tab
              <kbd className="rounded border px-1 font-sans">Tab</kbd>
            </span>
            <span className="flex items-center gap-1.5">
              Close
              <kbd className="rounded border px-1 font-sans">Esc</kbd>
            </span>
          </div>
        </Command>
      </CommandDialog>
    </>
  )
}
