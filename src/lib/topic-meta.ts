import type { Topic } from '#/data/topics.ts'

const DESCRIPTION_MIN = 140
const DESCRIPTION_SOFT_MIN = 120
const DESCRIPTION_MAX = 155

const PROPER_CASE_LABELS = new Set([
  '3D',
  'React',
  'Next.js',
  'Nuxt',
  'Vue',
  'React Native',
  'Expo',
  'Three.js',
  'Remotion',
  'SwiftUI',
  'shadcn/ui',
])

export function getTopicTitle(label: string): string {
  return `${label} Skills for Coding Agents | Deft`
}

export function getTopicDescription(topic: Pick<Topic, 'label' | 'description'>): string {
  const desc = topic.description.trim()
  if (desc.length >= DESCRIPTION_MIN && desc.length <= DESCRIPTION_MAX) return desc
  if (desc.length > DESCRIPTION_MAX) {
    const cut = desc.lastIndexOf(' ', DESCRIPTION_MAX - 1)
    return `${desc.slice(0, cut > 0 ? cut : DESCRIPTION_MAX - 1).trimEnd()}…`
  }

  const name = PROPER_CASE_LABELS.has(topic.label) ? topic.label : topic.label.toLowerCase()
  const candidates = desc.startsWith('Design skills ')
    ? [
        `${desc} Browse SKILL.md guides for AI coding agents on Deft.`,
        `${desc} Browse SKILL.md guides on Deft.`,
      ]
    : [
        `Browse ${name} skills for AI coding agents on Deft. ${desc} Explore SKILL.md guides and install commands.`,
        `Browse ${name} skills for AI coding agents on Deft. ${desc} Install SKILL.md guides with one command.`,
        `Browse ${name} skills for AI coding agents on Deft. ${desc} Explore SKILL.md guides by author.`,
        `Browse ${name} skills for AI coding agents on Deft. ${desc} View SKILL.md guides.`,
        `Browse ${name} skills for AI coding agents on Deft. ${desc}`,
        `Browse ${name} skills for coding agents on Deft. ${desc}`,
      ]

  return (
    candidates.find((c) => c.length >= DESCRIPTION_MIN && c.length <= DESCRIPTION_MAX) ??
    candidates.find((c) => c.length >= DESCRIPTION_SOFT_MIN && c.length <= DESCRIPTION_MAX) ??
    desc
  )
}

export function getTopicMeta(topic: Pick<Topic, 'label' | 'description'>): {
  title: string
  description: string
} {
  return {
    title: getTopicTitle(topic.label),
    description: getTopicDescription(topic),
  }
}
