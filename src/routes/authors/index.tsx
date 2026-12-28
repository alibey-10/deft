import { cn } from 'cn'
import { createFileRoute, Link } from '@tanstack/react-router'

import { PageIntro } from '#/components/site-header.tsx'
import { UrlSkillSearch, validateSkillSearch } from '#/components/skill-search.tsx'
import { AuthorAvatar } from '#/components/author-avatar.tsx'
import { useDirectory } from '#/lib/directory.ts'
import { linkClass } from '#/lib/link-class.ts'
import { breadcrumbs, pageHead } from '#/lib/page-head.ts'

export const Route = createFileRoute('/authors/')({
  validateSearch: validateSkillSearch,
  head: ({ match }) =>
    pageHead({
      title: 'Design Skill Authors: Anthropic, Figma & More | Deft',
      description:
        'Find design skills for coding agents by who wrote them, from Anthropic and Figma to Emil Kowalski. Read every skill in full before you install it.',
      path: '/authors',
      robots: match.search.q ? 'noindex, follow' : undefined,
      structuredData: [breadcrumbs([{ name: 'Authors', path: '/authors' }])],
    }),
  component: AuthorsPage,
})

function AuthorsPage() {
  const { authors } = useDirectory()
  const { q: query = '' } = Route.useSearch()
  const navigate = Route.useNavigate()
  const needle = query.trim().toLowerCase()
  const results = needle
    ? authors.filter(
        (a) =>
          a.key.includes(needle) ||
          a.profile?.name?.toLowerCase().includes(needle) ||
          a.repos.some((r) => r.toLowerCase().includes(needle)),
      )
    : authors

  return (
    <div className="mx-auto max-w-5xl">
      <PageIntro
        hero
        title="Design skills by author"
        description={
          <>
            The people and teams who write design skills for coding agents, from{' '}
            <AuthorLink author="anthropics">Anthropic</AuthorLink> and{' '}
            <AuthorLink author="figma">Figma</AuthorLink> to{' '}
            <AuthorLink author="emilkowalski">Emil Kowalski</AuthorLink>. Read any skill before
            installing.
          </>
        }
        className="pb-10"
      />
      <UrlSkillSearch
        value={query}
        onChange={(value) =>
          navigate({ search: value ? { q: value } : {}, replace: true, resetScroll: false })
        }
        placeholder="Search authors or repos…"
        className="mb-6"
      />
      {results.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">No authors match your search.</p>
      ) : (
        // Rows are inset by their hover fill, so the list hangs out to line avatars up with the title.
        <ul className="-mx-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((author) => (
            <li key={author.key}>
              <Link
                to="/authors/$author"
                params={{ author: author.key }}
                className="flex items-center gap-3 rounded-lg p-2 hover:bg-muted"
              >
                <AuthorAvatar author={author} morph />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">{author.name}</span>
                  <span className="truncate text-sm text-muted-foreground">
                    {author.repos.join(', ')}
                  </span>
                </span>
                <span className="relative shrink-0 text-sm text-muted-foreground tabular-nums">
                  {author.skills.length}
                  <span className="sr-only">
                    {author.skills.length === 1 ? ' skill' : ' skills'}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function AuthorLink({ author, children }: { author: string; children: string }) {
  return (
    <Link to="/authors/$author" params={{ author }} className={cn(linkClass, 'text-foreground')}>
      {children}
    </Link>
  )
}
