import { createFileRoute, notFound } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { GithubIcon, Link01Icon, Location01Icon, UserGroupIcon } from '@hugeicons/core-free-icons'

import { cn } from 'cn'

import { AuthorAvatar } from '#/components/author-avatar.tsx'
import { PageWithPicks } from '#/components/page-with-picks.tsx'
import { PageIntro } from '#/components/site-header.tsx'
import { CappedSkillGrid, validateShowSearch } from '#/components/capped-skill-grid.tsx'
import { RepoStars } from '#/components/repo-stars.tsx'
import { Card, CardDescription, CardHeader, CardTitle } from '#/components/ui/card.tsx'
import { loadDirectory, useDirectory } from '#/lib/directory.ts'

export const Route = createFileRoute('/authors/$author')({
  validateSearch: validateShowSearch,
  loader: async ({ params, context }) => {
    const author = (await loadDirectory(context.queryClient)).getAuthor(params.author)
    if (!author) throw notFound()
    return { authorKey: author.key, authorName: author.name }
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: `Design skills by ${loaderData.authorName} - Deft` }] : [],
  }),
  component: AuthorPage,
})

const formatCount = (n: number) =>
  new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n)

function AuthorPage() {
  const { show } = Route.useSearch()
  const navigate = Route.useNavigate()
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
            <li className="flex items-center gap-1.5">
              <HugeiconsIcon icon={UserGroupIcon} className="size-4" aria-hidden />
              <span>
                <span className="font-medium text-foreground tabular-nums">
                  {formatCount(profile.followers)}
                </span>{' '}
                {profile.followers === 1 ? 'follower' : 'followers'}
              </span>
            </li>
          )}
          {profile?.location && (
            <li className="flex items-center gap-1.5">
              <HugeiconsIcon icon={Location01Icon} className="size-4" aria-hidden />
              {profile.location}
            </li>
          )}
          {profile?.website && (
            <li className="flex min-w-0 items-center gap-1.5">
              <HugeiconsIcon icon={Link01Icon} className="size-4 shrink-0" aria-hidden />
              <a
                href={profile.website}
                target="_blank"
                rel="noreferrer"
                className="truncate hover:text-foreground"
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
          onShowMore={(next) =>
            navigate({ search: { show: next }, replace: true, resetScroll: false })
          }
        />
      </section>
    </PageWithPicks>
  )
}
