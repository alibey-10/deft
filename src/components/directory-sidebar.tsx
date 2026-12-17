import { useEffect, useState } from 'react'
import { Link, useLocation } from '@tanstack/react-router'

import { AuthorAvatar } from '#/components/author-avatar.tsx'
import { HotkeyHint } from '#/components/site-header.tsx'
import { SkillSearch } from '#/components/skill-search.tsx'
import { ScrollArea } from '#/components/ui/scroll-area.tsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs.tsx'
import { SIDEBAR_FILTER_ID } from '#/hooks/use-nav-hotkeys.ts'
import { useDirectory } from '#/lib/directory.ts'

type SidebarTab = 'topics' | 'authors'

// The active item gets a redline tick on its left edge rather than a filled pill.
const itemClass =
  'relative flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-full before:bg-redline before:opacity-0 data-[status=active]:font-medium data-[status=active]:text-foreground data-[status=active]:before:opacity-100'

function Count({ value }: { value: number }) {
  return (
    <span className="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums">{value}</span>
  )
}

export function DirectorySidebar() {
  const pathname = useLocation({ select: (location) => location.pathname })
  const routeTab: SidebarTab = pathname.startsWith('/authors') ? 'authors' : 'topics'
  const [tab, setTab] = useState<SidebarTab>(routeTab)
  const [query, setQuery] = useState('')
  const { authors, topicsWithSkills } = useDirectory()
  const topicGroups = [
    { title: 'Design engineering', items: topicsWithSkills.filter((t) => t.isDesignCore) },
    { title: 'Frameworks & libraries', items: topicsWithSkills.filter((t) => !t.isDesignCore) },
  ]

  // Follow the route when navigating between topic and author pages.
  useEffect(() => {
    if (pathname.startsWith('/topics') || pathname.startsWith('/authors')) setTab(routeTab)
  }, [pathname, routeTab])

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

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <Tabs
        value={tab}
        onValueChange={(value) => setTab(value as SidebarTab)}
        className="min-h-0 flex-1"
      >
        <TabsList variant="ghost" className="w-full">
          <TabsTrigger value="topics" aria-keyshortcuts="T">
            <HotkeyHint keyName="T" />
            Topics
          </TabsTrigger>
          <TabsTrigger value="authors" aria-keyshortcuts="A">
            <HotkeyHint keyName="A" />
            Authors
          </TabsTrigger>
        </TabsList>

        <SkillSearch
          id={SIDEBAR_FILTER_ID}
          value={query}
          onChange={setQuery}
          size="sm"
          placeholder={tab === 'topics' ? 'Filter topics…' : 'Filter authors…'}
        />

        <TabsContent value="topics" className="min-h-0">
          <ScrollArea className="h-full">
            <div className="flex flex-col gap-7 pt-2 pr-3 pb-4">
              {filteredGroups.map((group) => (
                <div key={group.title} className="flex flex-col gap-0.5">
                  <h3 className="px-2.5 pb-1.5 text-[0.8125rem] font-semibold text-foreground">
                    {group.title}
                  </h3>
                  {group.items.map((topic) => (
                    <Link
                      key={topic.slug}
                      to="/topics/$topic"
                      params={{ topic: topic.slug }}
                      className={itemClass}
                    >
                      <span className="truncate">{topic.label}</span>
                      <Count value={topic.count} />
                    </Link>
                  ))}
                </div>
              ))}
              {filteredGroups.length === 0 && <EmptyFilter />}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="authors" className="min-h-0">
          <ScrollArea className="h-full">
            <div className="flex flex-col gap-0.5 pt-2 pr-3 pb-4">
              {filteredAuthors.map((author) => (
                <Link
                  key={author.key}
                  to="/authors/$author"
                  params={{ author: author.key }}
                  className={itemClass}
                >
                  <AuthorAvatar author={author} size="base" />
                  <span className="truncate">{author.name}</span>
                  <Count value={author.skills.length} />
                </Link>
              ))}
              {filteredAuthors.length === 0 && <EmptyFilter />}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function EmptyFilter() {
  return <p className="px-2 py-6 text-center text-sm text-muted-foreground">No matches.</p>
}
