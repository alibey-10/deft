import { describe, expect, it } from 'vite-plus/test'

import { readFrontmatter } from '../../convex/github.ts'
import { skillFingerprint } from '../../convex/skillDiscoveryRules.ts'

const skill = (description: string) =>
  `---\nname: demo\ndescription: ${description}\n---\n\n# Demo\n`

describe('readFrontmatter', () => {
  it('keeps descriptions up to 500 characters whole', () => {
    const exact = 'a'.repeat(500)
    expect(readFrontmatter(skill('Fix layout shift.')).description).toBe('Fix layout shift.')
    expect(readFrontmatter(skill(exact)).description).toBe(exact)
    expect(readFrontmatter('---\nname: demo\n---\n').description).toBeUndefined()
  })

  it('cuts longer descriptions after a whole word', () => {
    const full = 'layout shift, '.repeat(60).trim()
    const description = readFrontmatter(skill(full)).description!
    expect(description.length).toBeLessThanOrEqual(500)
    expect(description.length).toBeGreaterThan(480)
    expect(description).toMatch(/ (layout|shift)…$/)
    expect(full.startsWith(description.slice(0, -1))).toBe(true)
  })

  it('cuts text with no spaces to the same limit', () => {
    expect(readFrontmatter(skill('a'.repeat(600))).description).toBe(`${'a'.repeat(499)}…`)
    const chinese = `修复 ${'布'.repeat(600)}`
    expect(readFrontmatter(skill(chinese)).description).toBe(`修复 ${'布'.repeat(496)}…`)
  })

  it('never leaves half an emoji', () => {
    const { description } = readFrontmatter(skill(`a${'🎨'.repeat(300)}`))
    expect(description).toBe(`a${'🎨'.repeat(249)}…`)
    expect(readFrontmatter(skill('🎨'.repeat(300))).description).toBe(`${'🎨'.repeat(249)}…`)
  })
})

describe('skillFingerprint', () => {
  it('matches a description stored under the old mid-word cut', () => {
    const full = 'layout shift, '.repeat(60).trim()
    expect(skillFingerprint('demo', full.slice(0, 500))).toBe(
      skillFingerprint('demo', readFrontmatter(skill(full)).description),
    )
  })
})
