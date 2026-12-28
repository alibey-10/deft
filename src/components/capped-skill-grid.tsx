import type { ReactNode } from 'react'

import { SkillGrid, type SkillCardMeta } from '#/components/skill-card.tsx'
import type { RegistrySkill } from '#/lib/directory.ts'

const PAGE_SIZE = 30

/** `?show=` search param: how many rows are open. Coming back to the page keeps them. */
export const validateShowSearch = (search: Record<string, unknown>): { show?: number } => {
  const show = Number(search.show)
  return Number.isInteger(show) && show > PAGE_SIZE ? { show } : {}
}

/** The first rows of a list that is already loaded, and a link for the next ones. */
export function CappedSkillGrid({
  skills,
  meta,
  show = PAGE_SIZE,
  renderShowMore,
}: {
  skills: RegistrySkill[]
  meta?: SkillCardMeta
  show?: number
  renderShowMore: (nextShow: number) => ReactNode
}) {
  return (
    <div className="flex flex-col gap-6">
      <SkillGrid skills={skills.slice(0, show)} meta={meta} />
      {skills.length > show && renderShowMore(show + PAGE_SIZE)}
    </div>
  )
}
