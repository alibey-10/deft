import { createFileRoute, notFound } from '@tanstack/react-router'

import { PageWithPicks } from '#/components/page-with-picks.tsx'
import { PageIntro } from '#/components/site-header.tsx'
import { CappedSkillGrid, validateShowSearch } from '#/components/capped-skill-grid.tsx'
import { SkillSortTabs, sortSkills, validateSortSearch } from '#/components/skill-sort.tsx'
import { getTopic, useDirectory } from '#/lib/directory.ts'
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
    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
      ],
    }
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
          onShowMore={(next) =>
            navigate({
              search: (prev) => ({ ...prev, show: next }),
              replace: true,
              resetScroll: false,
            })
          }
        />
      </section>
    </PageWithPicks>
  )
}
