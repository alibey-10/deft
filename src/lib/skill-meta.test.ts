import { describe, expect, it } from 'vite-plus/test'

import { registry } from '#/data/registry.ts'
import { formatAuthorName, formatSkillName, getSkillHeading, getSkillTitle } from './skill-meta.ts'

describe('skill-meta', () => {
  it('formats representative skill names into title case with technical casing', () => {
    expect(getSkillHeading('hallmark')).toBe('Hallmark Skill')
    expect(getSkillTitle('hallmark', 'nutlope')).toBe('Hallmark Skill - Nutlope')
    expect(getSkillHeading('baseline-ui')).toBe('Baseline UI Skill')
    expect(getSkillTitle('baseline-ui', 'ibelick')).toBe('Baseline UI Skill - Ibelick')
    expect(formatSkillName('create-design-md')).toBe('Create DESIGN.md')
    expect(formatSkillName('improve-claude-md')).toBe('Improve CLAUDE.md')
    expect(formatSkillName('tailwindcss')).toBe('Tailwind CSS')
    expect(formatSkillName('threejs-animation')).toBe('Three.js Animation')
    expect(formatSkillName('swiftui-ui-patterns')).toBe('SwiftUI UI Patterns')
    expect(formatSkillName('gsap-scrolltrigger-storytelling')).toBe(
      'GSAP ScrollTrigger Storytelling',
    )
    expect(formatSkillName('i-have-adhd')).toBe('I Have ADHD')
    expect(formatSkillName('expo-web-to-native')).toBe('Expo Web to Native')
    expect(formatSkillName('design-taste-frontend-v1')).toBe('Design Taste Frontend v1')
    expect(formatSkillName('shadcn')).toBe('shadcn')
    expect(formatSkillName('daisyui')).toBe('daisyUI')
  })

  it('avoids doubling "Skill" when the name already ends with skill or skills', () => {
    expect(getSkillHeading('oklch-skill')).toBe('OKLCH Skill')
    expect(getSkillHeading('agent-skill')).toBe('Agent Skill')
    expect(getSkillHeading('rossark-motion-skill')).toBe('Rossark Motion Skill')
    expect(getSkillHeading('appllama-app-design-skill')).toBe('Appllama App Design Skill')
    expect(getSkillHeading('web-technique-to-skill')).toBe('Web Technique to Skill')
    expect(getSkillHeading('setup-matt-pocock-skills')).toBe('Setup Matt Pocock Skills')
    expect(getSkillHeading('article-prompts-to-skills')).toBe('Article Prompts to Skills')
  })

  it('preserves already-cased names', () => {
    expect(getSkillHeading('Agentic UX Design - Relationship-Centric Interfaces')).toBe(
      'Agentic UX Design - Relationship-Centric Interfaces Skill',
    )
  })

  it('uppercases the first letter of the author name while preserving the rest', () => {
    expect(formatAuthorName('ibelick')).toBe('Ibelick')
    expect(formatAuthorName('nutlope')).toBe('Nutlope')
    expect(formatAuthorName('  vercel-labs  ')).toBe('Vercel-labs')
    expect(formatAuthorName('MengTo')).toBe('MengTo')
    expect(formatAuthorName('0xdesign')).toBe('0xdesign')
    expect(formatAuthorName('   ')).toBe('')
    expect(getSkillTitle('hallmark', '  nutlope  ')).toBe('Hallmark Skill - Nutlope')
  })

  it('handles empty names and authors cleanly', () => {
    expect(getSkillHeading('   ')).toBe('Skill')
    expect(getSkillTitle('hallmark', '  ')).toBe('Hallmark Skill')
  })

  it('formats every registry entry cleanly without doubling skill words', () => {
    for (const skill of registry) {
      const heading = getSkillHeading(skill.name)
      const author = formatAuthorName(skill.user)
      expect(heading, `${skill.pathSlug}: "${heading}"`).toMatch(/\bskills?$/i)
      expect(heading, `${skill.pathSlug}: "${heading}"`).not.toMatch(/\bskills?\s+skills?\b/i)
      expect(author, `${skill.pathSlug}: "${author}"`).not.toMatch(/^[a-z]/)
      expect(getSkillTitle(skill.name, skill.user)).toBe(`${heading} - ${author}`)
    }
  })
})
