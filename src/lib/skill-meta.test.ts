import { describe, expect, it } from 'vite-plus/test'

import { registry } from '#/data/registry.ts'
import {
  formatAuthorName,
  formatSkillName,
  getSkillHeading,
  getSkillMetaDescription,
  getSkillTitle,
} from './skill-meta.ts'

describe('skill-meta', () => {
  it('formats representative skill names into title case with technical casing', () => {
    expect(getSkillHeading('hallmark')).toBe('Hallmark Skill')
    expect(getSkillTitle('hallmark', 'nutlope')).toBe('Hallmark Skill by Nutlope | Deft')
    expect(getSkillHeading('baseline-ui')).toBe('Baseline UI Skill')
    expect(getSkillTitle('baseline-ui', 'ibelick')).toBe('Baseline UI Skill by Ibelick | Deft')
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
    expect(getSkillTitle('hallmark', '  nutlope  ')).toBe('Hallmark Skill by Nutlope | Deft')
  })

  it('handles empty names and authors cleanly', () => {
    expect(getSkillHeading('   ')).toBe('Skill')
    expect(getSkillTitle('hallmark', '  ')).toBe('Hallmark Skill | Deft')
  })

  it('drops author and brand suffix when title would exceed 60 characters', () => {
    const longName = 'Agentic UX Design - Relationship-Centric Interfaces'
    expect(getSkillTitle(longName, 'bencium')).toBe(`${longName} Skill`)
    expect(getSkillTitle('very-long-frontend-accessibility-review-checklist', 'someone-long')).toBe(
      'Very Long Frontend Accessibility Review Checklist Skill',
    )
    expect(getSkillTitle('typography-audit-guidelines-for-web', 'really-long-organization')).toBe(
      'Typography Audit Guidelines for Web Skill | Deft',
    )
  })

  it('formats every registry entry cleanly without doubling skill words', () => {
    for (const skill of registry) {
      const heading = getSkillHeading(skill.name)
      const author = formatAuthorName(skill.user)
      const withAuthorAndBrand = `${heading} by ${author} | Deft`
      const withBrand = `${heading} | Deft`
      const expected =
        withAuthorAndBrand.length <= 60
          ? withAuthorAndBrand
          : withBrand.length <= 60
            ? withBrand
            : heading
      expect(heading, `${skill.pathSlug}: "${heading}"`).toMatch(/\bskills?$/i)
      expect(heading, `${skill.pathSlug}: "${heading}"`).not.toMatch(/\bskills?\s+skills?\b/i)
      expect(author, `${skill.pathSlug}: "${author}"`).not.toMatch(/^[a-z]/)
      expect(getSkillTitle(skill.name, skill.user)).toBe(expected)
    }
  })

  it('builds safe, bounded meta descriptions from raw skill descriptions', () => {
    expect(getSkillMetaDescription('>', 'Ponytail Skill', 'DietrichGebert')).toBe(
      'Read Ponytail Skill by DietrichGebert (SKILL.md) on Deft and install it in your coding agent with one command.',
    )
    expect(getSkillMetaDescription('   ', 'Hallmark Skill', 'Nutlope')).toBe(
      'Read Hallmark Skill by Nutlope (SKILL.md) on Deft and install it in your coding agent with one command.',
    )

    const short = getSkillMetaDescription('Design systems for React apps', 'Systems Skill', 'Acme')
    expect(short).toBe('Design systems for React apps. Read SKILL.md and install on Deft.')

    const routed = getSkillMetaDescription(
      'Audit layout rhythm, type scale, and accessible contrast across every page of your web application. Use when the user asks for a visual design critique.',
      'Layout Critique Skill',
      'Acme',
    )
    expect(routed).toBe(
      'Audit layout rhythm, type scale, and accessible contrast across every page of your web application. Read SKILL.md and install on Deft.',
    )

    const long =
      'Build convincing woven cloth in Three.js, with a thread-level weave normal map, sheen shading, wind vertex displacement, dynamic draping physics, and interactive lighting controls for high-resolution scenes.'
    const truncated = getSkillMetaDescription(long, '3D Cloth Material Skill', 'MengTo')
    expect(truncated.length).toBeLessThanOrEqual(158)
    expect(truncated.endsWith('…')).toBe(true)
  })
})
