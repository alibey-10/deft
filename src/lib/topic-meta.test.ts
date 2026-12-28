import { describe, expect, it } from 'vite-plus/test'

import { topicBySlug, topics } from '#/data/topics.ts'
import { getTopicDescription, getTopicMeta } from './topic-meta.ts'

describe('getTopicMeta', () => {
  it('formats every topic title as "[topic] Skills for Coding Agents | Deft" within 60 characters', () => {
    for (const topic of topics) {
      const { title } = getTopicMeta(topic)
      expect(title).toBe(`${topic.label} Skills for Coding Agents | Deft`)
      expect(title.length, `${topic.slug}: "${title}"`).toBeLessThanOrEqual(60)
      expect(title).not.toContain(' UI skills')
    }
  })

  it('keeps every topic description within 140-155 characters', () => {
    for (const topic of topics) {
      const { description } = getTopicMeta(topic)
      expect(description.length, `${topic.slug}: "${description}"`).toBeGreaterThanOrEqual(140)
      expect(description.length, `${topic.slug}: "${description}"`).toBeLessThanOrEqual(155)
    }
  })

  it('preserves proper casing for framework and technical labels', () => {
    for (const slug of ['react', '3d', 'nextjs'] as const) {
      const topic = topicBySlug.get(slug)!
      expect(getTopicDescription(topic)).toContain(`Browse ${topic.label} skills`)
    }
    const shadcn = topicBySlug.get('shadcn-ui-development')!
    expect(getTopicDescription(shadcn)).toContain('shadcn/ui')
  })

  it('does not double-prefix descriptions starting with "Design skills"', () => {
    const frameworks = topicBySlug.get('frameworks')!
    const description = getTopicDescription(frameworks)
    expect(description.startsWith('Design skills for UI frameworks')).toBe(true)
    expect(description).not.toContain('Browse other frameworks skills')
  })

  it('truncates over-long descriptions cleanly to at most 155 characters', () => {
    const longDesc =
      'Comprehensive UI engineering skills covering design systems, component architecture, accessibility audits, motion choreography, typography scales, color tokens, and performance tuning.'
    const description = getTopicDescription({ label: 'Design', description: longDesc })
    expect(description.length).toBeLessThanOrEqual(155)
    expect(description.endsWith('…')).toBe(true)
  })
})
