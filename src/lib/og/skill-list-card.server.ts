import type { Directory, RegistrySkill } from '#/lib/directory.ts'
import { drawPng, loadImage, type DrawnCard } from '#/lib/og/draw.server.ts'
import { slashName } from '#/lib/og/skill-card-text.ts'
import {
  FRONT_SLUG,
  skillListCard,
  SLUGS_ABOVE,
  SLUGS_BELOW,
  WHEEL_SIDE,
  type WheelSkill,
} from '#/lib/og/skill-list-card.tsx'

/** Draws the link preview of the list of skills. */
export async function renderSkillListCard({ getSkill, getAuthor }: Directory): Promise<DrawnCard> {
  const load = async (skill: RegistrySkill): Promise<WheelSkill> => {
    const author = getAuthor(skill.sourceKey)
    return {
      pathSlug: skill.pathSlug,
      name: slashName(skill),
      author: author?.name ?? skill.user,
      avatar: author && (await loadImage(author.avatarUrl)),
    }
  }
  const loadSide = (slugs: string[]) =>
    Promise.all(
      slugs
        .flatMap((slug) => getSkill(slug) ?? [])
        .slice(0, WHEEL_SIDE)
        .map(load),
    )

  const frontSkill = getSkill(FRONT_SLUG)
  // The route answers with the site's own image instead.
  if (!frontSkill) throw new Error(`${FRONT_SLUG} is not in the directory`)
  const [front, above, below] = await Promise.all([
    load(frontSkill),
    loadSide(SLUGS_ABOVE),
    loadSide(SLUGS_BELOW),
  ])
  return {
    png: await drawPng(skillListCard({ front, above, below })),
    complete: [front, ...above, ...below].every(({ avatar }) => avatar !== undefined),
  }
}
