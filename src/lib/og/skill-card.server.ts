import { Resvg } from '@resvg/resvg-wasm'
import satori from 'satori/standalone'

import type { Author, RegistrySkill } from '#/lib/directory.ts'
import { loadEngine } from '#/lib/og/engine.server.ts'
import { encodePng } from '#/lib/og/png.ts'
import { cardExcerpt, isDrawable, slashName } from '#/lib/og/skill-card-text.ts'
import { CARD, skillCard } from '#/lib/og/skill-card.tsx'
import { parseSkill } from '#/lib/skill-content.ts'
import { loadSkillMarkdown } from '#/lib/skill-source.server.ts'
import { formatSkillSummary } from '#/lib/skill-summary.ts'

const AVATAR_TIMEOUT_MS = 3000

/** An image's type from its first bytes, if it is one the renderer can draw. */
function imageType(bytes: Uint8Array) {
  if (bytes[0] === 0x89 && bytes[1] === 0x50) return 'image/png'
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return 'image/jpeg'
  if (bytes[0] === 0x47 && bytes[1] === 0x49) return 'image/gif'
}

/** The author's avatar as a data URL. The card does without one rather than fail. */
async function loadAvatar(avatarUrl: string) {
  try {
    const url = new URL(avatarUrl)
    url.searchParams.set('size', '120')
    const response = await fetch(url, { signal: AbortSignal.timeout(AVATAR_TIMEOUT_MS) })
    if (!response.ok) return
    const bytes = new Uint8Array(await response.arrayBuffer())
    const type = imageType(bytes)
    if (!type) return
    let binary = ''
    for (const byte of bytes) binary += String.fromCharCode(byte)
    return `data:${type};base64,${btoa(binary)}`
  } catch {
    return
  }
}

/**
 * Draws a skill's link preview as a PNG. `complete` is false when something couldn't be loaded and
 * the card made do without it, so a better one may be possible soon.
 */
export async function renderSkillCard(skill: RegistrySkill, author: Author | undefined) {
  const [fonts, source, avatar] = await Promise.all([
    loadEngine(),
    loadSkillMarkdown(skill.pathSlug).catch(() => null),
    author && loadAvatar(author.avatarUrl),
  ])

  const displayName = author?.profile?.name?.trim()
  const svg = await satori(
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
    { ...CARD, fonts },
  )

  const resvg = new Resvg(svg, { font: { loadSystemFonts: false } })
  const image = resvg.render()
  try {
    return {
      png: await encodePng(image.pixels, image.width, image.height),
      complete: source !== null && avatar !== undefined,
    }
  } finally {
    // Their memory belongs to the drawing engine, where garbage collection can't reach it.
    image.free()
    resvg.free()
  }
}
