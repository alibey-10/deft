import type { Author, RegistrySkill } from '#/lib/directory.ts'
import { drawPng, loadImage, type DrawnCard } from '#/lib/og/draw.server.ts'
import { cardExcerpt, isDrawable, slashName } from '#/lib/og/skill-card-text.ts'
import { skillCard } from '#/lib/og/skill-card.tsx'
import { parseSkill } from '#/lib/skill-content.ts'
import { loadSkillMarkdown } from '#/lib/skill-source.server.ts'
import { formatSkillSummary } from '#/lib/skill-summary.ts'

/** Draws a skill's link preview. */
export async function renderSkillCard(
  skill: RegistrySkill,
  author: Author | undefined,
): Promise<DrawnCard> {
  const [source, avatar] = await Promise.all([
    loadSkillMarkdown(skill.pathSlug).catch(() => null),
    author && loadImage(author.avatarUrl),
  ])

  const displayName = author?.profile?.name?.trim()
  const png = await drawPng(
    skillCard({
      name: slashName(skill),
      author: displayName && isDrawable(displayName) ? displayName : (author?.name ?? skill.user),
      avatar,
      fileName: decodeURIComponent(new URL(skill.rawUrl).pathname.split('/').at(-1) ?? ''),
      excerpt: cardExcerpt(
        source ? parseSkill(source.text).body : undefined,
        formatSkillSummary(skill.description),
      ),
    }),
  )
  return { png, complete: source !== null && avatar !== undefined }
}
