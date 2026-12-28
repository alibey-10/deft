import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { GithubIcon } from '@hugeicons/core-free-icons'

import { cn } from 'cn'

import { AuthorAvatar } from '#/components/author-avatar.tsx'
import { PageWithPicks } from '#/components/page-with-picks.tsx'
import { PageIntro } from '#/components/site-header.tsx'
import { CappedSkillGrid, validateShowSearch } from '#/components/capped-skill-grid.tsx'
import { RepoStars } from '#/components/repo-stars.tsx'
import { buttonVariants } from '#/components/ui/button.tsx'
import { Card, CardDescription, CardHeader, CardTitle } from '#/components/ui/card.tsx'
import { getAuthorDescription, getAuthorTitle } from '#/lib/author-meta.ts'
import { loadDirectory, topicLabel, useDirectory } from '#/lib/directory.ts'
import { linkClass } from '#/lib/link-class.ts'
import { absoluteUrl, breadcrumbs, pageHead } from '#/lib/page-head.ts'

export const Route = createFileRoute('/authors/$author')({
  validateSearch: validateShowSearch,
  loader: async ({ params, context }) => {
    const author = (await loadDirectory(context.queryClient)).getAuthor(params.author)
    if (!author) throw notFound()
    const displayName = author.profile?.name?.trim() || author.name
    const topicCounts = new Map<string, number>()
    for (const skill of author.skills) {
      for (const slug of skill.topics) {
        const label = topicLabel(slug)
        topicCounts.set(label, (topicCounts.get(label) ?? 0) + 1)
      }
    }
    const topTopics = [...topicCounts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 3)
      .map(([label]) => label)
    return {
      authorKey: author.key,
      displayName,
      bio: author.profile?.bio ?? null,
      skillCount: author.skills.length,
      topTopics,
    }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [] }
    const { authorKey, displayName, bio, skillCount, topTopics } = loaderData
    const path = `/authors/${authorKey}`
    const description = getAuthorDescription({ displayName, skillCount, topTopics, bio })
    return pageHead({
      title: getAuthorTitle(displayName),
      description,
      path,
      structuredData: [
        breadcrumbs([
          { name: 'Authors', path: '/authors' },
          { name: displayName, path },
        ]),
        {
          '@type': 'CollectionPage',
          name: `${displayName} design skills`,
          description,
          url: absoluteUrl(path),
        },
      ],
    })
  },
  component: AuthorPage,
})

const formatCount = (n: number) =>
  new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n)

function AuthorPage() {
  const { show } = Route.useSearch()
  const { authorKey } = Route.useLoaderData()
  const author = useDirectory().getAuthor(authorKey)
  if (!author) throw notFound()
  const profile = author.profile
  const displayName = profile?.name ?? author.name
  const repos = author.repos.map((repo) => {
    const skills = author.skills.filter((s) => s.repo === repo)
    // Some skills come from an author's own site, where there's no repo to link to.
    const onGithub = skills.some((s) => s.githubUrl.startsWith('https://github.com/'))
    return {
      repo,
      user: skills[0].user,
      onGithub,
      stars: onGithub ? skills[0].stars : undefined,
      description: author.repoDescriptions.get(repo),
    }
  })

  return (
    <PageWithPicks>
      <PageIntro
        title={
          <span className="flex items-center gap-3">
            <AuthorAvatar author={author} size="lg" morph />
            {displayName}
          </span>
        }
        description={profile?.bio ?? undefined}
      >
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {profile && (
            <li>
              <span>
                <span className="font-medium text-foreground tabular-nums">
                  {formatCount(profile.followers)}
                </span>{' '}
                {profile.followers === 1 ? 'follower' : 'followers'}
              </span>
            </li>
          )}
          {profile?.location && <li>{profile.location}</li>}
          {profile?.website && (
            <li className="flex min-w-0">
              <a
                href={profile.website}
                target="_blank"
                rel="noreferrer"
                className={cn(linkClass, 'truncate text-foreground')}
              >
                {profile.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}
              </a>
            </li>
          )}
        </ul>
      </PageIntro>

      <section
        aria-label={repos.length === 1 ? 'Repository' : 'Repositories'}
        className={cn('mb-10 grid gap-4', repos.length > 1 && 'md:grid-cols-2')}
      >
        {repos.map(({ repo, user, onGithub, stars, description }) => (
          <Card key={repo}>
            <CardHeader>
              <CardTitle>
                <div className="flex min-w-0 items-center gap-2">
                  <HugeiconsIcon icon={GithubIcon} className="size-5 shrink-0" aria-hidden />
                  {onGithub ? (
                    <a
                      href={`https://github.com/${user}/${repo}`}
                      target="_blank"
                      rel="noreferrer"
                      className="truncate hover:underline hover:underline-offset-4"
                    >
                      {user}/{repo}
                    </a>
                  ) : (
                    <span className="truncate">
                      {user}/{repo}
                    </span>
                  )}
                  {stars !== undefined && (
                    <span className="ml-auto flex pl-2">
                      <RepoStars user={user} repo={repo} stars={stars} />
                    </span>
                  )}
                </div>
              </CardTitle>
              {description && <CardDescription>{description}</CardDescription>}
            </CardHeader>
          </Card>
        ))}
      </section>

      <section aria-label="Skills">
        <CappedSkillGrid
          skills={author.skills}
          meta="topics"
          show={show}
          renderShowMore={(next) => (
            <Link
              to="/authors/$author"
              params={{ author: authorKey }}
              search={{ show: next }}
              replace
              resetScroll={false}
              className={cn(buttonVariants({ variant: 'outline' }), 'self-center')}
            >
              Show more
            </Link>
          )}
        />
      </section>
    </PageWithPicks>
  )
}
