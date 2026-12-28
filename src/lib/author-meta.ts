const TITLE_MAX = 60
const DESCRIPTION_MAX = 158

function truncateAtWord(text: string, max: number): string {
  if (text.length <= max) return text
  const cut = text.lastIndexOf(' ', max - 1)
  const head = text.slice(0, cut > 0 ? cut : max - 1)
  return `${head.replace(/[\s,;:.—–-]+$/, '')}…`
}

export function getAuthorTitle(displayName: string): string {
  const full = `${displayName} Design Skills for Coding Agents | Deft`
  if (full.length <= TITLE_MAX) return full
  const medium = `${displayName} Design Skills | Deft`
  if (medium.length <= TITLE_MAX) return medium
  return `${displayName} | Deft`
}

export function getAuthorDescription({
  displayName,
  skillCount,
  topTopics,
  bio,
}: {
  displayName: string
  skillCount: number
  topTopics: string[]
  bio?: string | null
}): string {
  const noun = skillCount === 1 ? 'design skill' : 'design skills'
  const topicText = topTopics.slice(0, 3).join(', ')
  const cleanBio = bio?.replace(/\s+/g, ' ').trim()
  const cta = 'Read every SKILL.md in full on Deft.'

  const candidates = [
    ...(topicText
      ? [
          `Browse ${skillCount} ${noun} by ${displayName} for ${topicText}. ${cta}`,
          `Browse ${skillCount} ${noun} by ${displayName} covering ${topicText}. ${cta}`,
        ]
      : []),
    ...(cleanBio
      ? [
          `Browse ${skillCount} ${noun} by ${displayName}. ${/[.!?]$/.test(cleanBio) ? cleanBio : `${cleanBio}.`} ${cta}`,
        ]
      : []),
    `Browse ${skillCount} ${noun} by ${displayName} for coding agents. ${cta}`,
  ]

  const fitting = candidates.find((c) => c.length >= 120 && c.length <= DESCRIPTION_MAX)
  if (fitting) return fitting
  return truncateAtWord(candidates[0], DESCRIPTION_MAX)
}
