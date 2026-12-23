import { createFileRoute, redirect } from '@tanstack/react-router'

import { AgentSession, agentSearchQuery } from '#/components/home/agent-session.tsx'
import { Closing } from '#/components/home/closing.tsx'
import { FiveRules } from '#/components/home/five-rules.tsx'
import { HeroWipe } from '#/components/home/hero-wipe.tsx'
import { SkillFile } from '#/components/home/skill-file.tsx'
import { TopicWall } from '#/components/home/topic-wall.tsx'
import { validateSkillSearch } from '#/components/skill-search.tsx'

export const Route = createFileRoute('/')({
  validateSearch: validateSkillSearch,
  // The skill list used to live here, so links to a search still arrive at `/?q=…`.
  beforeLoad: ({ search }) => {
    if (search.q) throw redirect({ to: '/skills', search: { q: search.q }, statusCode: 301 })
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(agentSearchQuery),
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
