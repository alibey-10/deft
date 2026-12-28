import { describe, expect, it } from 'vite-plus/test'

import { getAuthorDescription, getAuthorTitle } from './author-meta.ts'

describe('author-meta', () => {
  it('picks the richest title fitting within 60 characters', () => {
    expect(getAuthorTitle('Anthropic')).toBe('Anthropic Design Skills for Coding Agents | Deft')
    expect(getAuthorTitle('Emil Kowalski')).toBe(
      'Emil Kowalski Design Skills for Coding Agents | Deft',
    )
    expect(getAuthorTitle('Super Long Organization Name Here')).toBe(
      'Super Long Organization Name Here Design Skills | Deft',
    )
    expect(getAuthorTitle('An Exceptionally Long Organization Name That Exceeds Limits')).toBe(
      'An Exceptionally Long Organization Name That Exceeds Limits | Deft',
    )
  })

  it('builds unique descriptions within 158 characters for single and multiple skills', () => {
    const multi = getAuthorDescription({
      displayName: 'Anthropic',
      skillCount: 4,
      topTopics: ['Visual', 'Craft', 'Systems'],
      bio: 'AI safety and research company.',
    })
    expect(multi).toContain('4 design skills by Anthropic')
    expect(multi).toContain('Visual, Craft, Systems')
    expect(multi.length).toBeLessThanOrEqual(158)

    const singleNoBio = getAuthorDescription({
      displayName: '0xdesign',
      skillCount: 1,
      topTopics: ['Motion'],
      bio: null,
    })
    expect(singleNoBio).toContain('1 design skill by 0xdesign')
    expect(singleNoBio.length).toBeLessThanOrEqual(158)

    const longBio = getAuthorDescription({
      displayName: 'Maker',
      skillCount: 2,
      topTopics: [],
      bio: 'Designing high-precision web interfaces, animation tools, typography systems, and open source developer experiences for modern engineering teams everywhere.',
    })
    expect(longBio.length).toBeLessThanOrEqual(158)
    expect(longBio.endsWith('…')).toBe(true)
  })
})
