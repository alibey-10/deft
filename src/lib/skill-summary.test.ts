import { describe, expect, it } from 'vite-plus/test'

import { formatSkillSummary } from './skill-summary.ts'

describe('formatSkillSummary', () => {
  it('strips trailing agent-routing boilerplate after a real opening sentence', () => {
    expect(
      formatSkillSummary(
        'Make every animation interruptible — interrupt each one halfway, find the ones that jump, restart, ignore clicks, or block the page, and fix the cause. Use when an animation misbehaves.',
      ),
    ).toBe(
      'Make every animation interruptible — interrupt each one halfway, find the ones that jump, restart, ignore clicks, or block the page, and fix the cause.',
    )

    expect(
      formatSkillSummary(
        'Audit an existing product surface against its own design evidence, identify verified UI problems, and write self-contained implementation plans for another agent. Strictly avoid editing source.',
      ),
    ).toBe(
      'Audit an existing product surface against its own design evidence, identify verified UI problems, and write self-contained implementation plans for another agent.',
    )

    expect(
      formatSkillSummary(
        'Create device-framed screenshots, product images, videos, or live UI mockups. Triggers on mockup requests.',
      ),
    ).toBe('Create device-framed screenshots, product images, videos, or live UI mockups.')
  })

  it('leaves out code marks', () => {
    expect(formatSkillSummary('Run `/hallmark audit` on a page.')).toBe(
      'Run /hallmark audit on a page.',
    )
  })

  it('preserves descriptions that begin with routing phrases', () => {
    const uiSkillsRoot =
      'Use before UI-related work to select the smallest useful UI Skills context through the ui-skills CLI.'
    expect(formatSkillSummary(uiSkillsRoot)).toBe(uiSkillsRoot)

    const useWhenLead = 'Use when creating landing pages with strong visual hierarchy.'
    expect(formatSkillSummary(useWhenLead)).toBe(useWhenLead)
  })

  it('keeps short opening sentences intact when boilerplate check would leave too little', () => {
    const shortLead = 'Short UI helper. Use when building modals.'
    expect(formatSkillSummary(shortLead)).toBe(shortLead)
  })

  it('collapses newlines and extra whitespace and handles empty strings', () => {
    expect(formatSkillSummary('  Build   responsive\n\tlayouts   cleanly.  ')).toBe(
      'Build responsive layouts cleanly.',
    )
    expect(formatSkillSummary('')).toBe('')
    expect(formatSkillSummary('   \n\t  ')).toBe('')
  })
})
