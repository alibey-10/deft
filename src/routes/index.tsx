import { createFileRoute, redirect } from '@tanstack/react-router'

import { AgentSession, agentSearchQuery } from '#/components/home/agent-session.tsx'
import { Closing } from '#/components/home/closing.tsx'
import { FiveRules } from '#/components/home/five-rules.tsx'
import { HeroWipe } from '#/components/home/hero-wipe.tsx'
import { SkillFile } from '#/components/home/skill-file.tsx'
import { TopicWall } from '#/components/home/topic-wall.tsx'
import { validateSkillSearch } from '#/components/skill-search.tsx'
import { pageHead, SITE_URL } from '#/lib/page-head.ts'

export const Route = createFileRoute('/')({
  validateSearch: validateSkillSearch,
  // The skill list used to live here, so links to a search still arrive at `/?q=…`.
  beforeLoad: ({ search }) => {
    if (search.q) throw redirect({ to: '/skills', search: { q: search.q }, statusCode: 301 })
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(agentSearchQuery),
  head: () =>
    pageHead({
      title: 'Design Skills Directory for Coding Agents | Deft',
      description:
        'Browse design skills for coding agents. Find SKILL.md guides for accessibility, motion, typography, and design systems by topic or author.',
      path: '/',
      structuredData: [
        {
          '@type': 'WebSite',
          name: 'Deft',
          url: `${SITE_URL}/`,
          potentialAction: {
            '@type': 'SearchAction',
            target: {
              '@type': 'EntryPoint',
              urlTemplate: `${SITE_URL}/skills?q={search_term_string}`,
            },
            'query-input': 'required name=search_term_string',
          },
        },
        {
          '@type': 'Organization',
          name: 'Deft',
          url: `${SITE_URL}/`,
          logo: `${SITE_URL}/logo.svg`,
          sameAs: ['https://github.com/alibey-10/deft', 'https://x.com/alibey_10'],
        },
      ],
    }),
  component: Home,
})

function Home() {
  return (
    <>
      <HeroWipe />
      <SkillFile />
      <FiveRules />
      <TopicWall />
      <AgentSession />
      <Closing />
    </>
  )
}
