import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { cn } from 'cn'

import { PageWithPicks } from '#/components/page-with-picks.tsx'
import { PageIntro } from '#/components/site-header.tsx'
import { CappedSkillGrid, validateShowSearch } from '#/components/capped-skill-grid.tsx'
import { SkillSortTabs, sortSkills, validateSortSearch } from '#/components/skill-sort.tsx'
import { buttonVariants } from '#/components/ui/button.tsx'
import { getTopic, useDirectory } from '#/lib/directory.ts'
import { breadcrumbs, pageHead } from '#/lib/page-head.ts'
import { getTopicMeta } from '#/lib/topic-meta.ts'

export const Route = createFileRoute('/topics/$topic')({
  validateSearch: (search: Record<string, unknown>) => ({
    ...validateSortSearch(search),
    ...validateShowSearch(search),
  }),
  loader: ({ params }) => {
    const topic = getTopic(params.topic)
    if (!topic) throw notFound()
    return { topic }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [] }
    const { title, description } = getTopicMeta(loaderData.topic)
    const path = `/topics/${loaderData.topic.slug}`
    return pageHead({
      title,
      description,
      path,
      structuredData: [
        breadcrumbs([
          { name: 'Topics', path: '/topics' },
          { name: `${loaderData.topic.label} skills`, path },
        ]),
      ],
    })
  },
  component: TopicPage,
})

function TopicPage() {
  const { topic } = Route.useLoaderData()
  const { skillsByTopic } = useDirectory()
  const { sort = 'recent', show } = Route.useSearch()
  const navigate = Route.useNavigate()
  const skills = sortSkills(skillsByTopic.get(topic.slug) ?? [], sort)

  return (
    <PageWithPicks>
      <PageIntro title={`${topic.label} skills`} description={topic.description} />
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-end gap-2">
          <SkillSortTabs
            value={sort}
            onChange={(value) =>
              navigate({
                search: value === 'recent' ? {} : { sort: value },
                replace: true,
                resetScroll: false,
              })
            }
          />
        </div>
        <CappedSkillGrid
          skills={skills}
          show={show}
          renderShowMore={(next) => (
            <Link
              to="/topics/$topic"
              params={{ topic: topic.slug }}
              search={{ ...(sort !== 'recent' ? { sort } : {}), show: next }}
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
