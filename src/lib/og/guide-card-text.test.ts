import { describe, expect, it } from 'vite-plus/test'

import { brandGuides, getBrandGuide, savedAs } from '#/data/brand-guides.ts'
import { fitGuideTitle, guideOpening, sheetText } from './guide-card-text.ts'
import { measure, NAME_WIDTH, skillExcerpt } from './skill-card-text.ts'

describe('fitGuideTitle', () => {
  it('puts the brand over what its file is', () => {
    expect(fitGuideTitle(getBrandGuide('nuxt')!)).toEqual({
      lines: ['Nuxt', 'DESIGN.md'],
      size: 96,
    })
    expect(fitGuideTitle(getBrandGuide('cal')!).lines).toEqual(['Cal.com', 'brand guidelines'])
  })

  it('fits every brand at a size that stays large', () => {
    for (const guide of brandGuides) {
      const { lines, size } = fitGuideTitle(guide)
      expect(size).toBeGreaterThan(64)
      for (const line of lines) expect(measure(line, size)).toBeLessThanOrEqual(NAME_WIDTH)
    }
  })
})

it('has labels short enough for the frame', () => {
  // The label is 447px wide at most, with 14px at each side. Mono at 21px takes 12.7px a letter.
  for (const guide of brandGuides) expect(savedAs(guide).length).toBeLessThanOrEqual(32)
})

describe('guideOpening', () => {
  it('starts at the first heading outside a code block', () => {
    expect(guideOpening('> For agents: read this.\n\n```sh\n# no\n```\n# Brand\n\nText')).toBe(
      '# Brand\n\nText',
    )
  })

  it('keeps a file without headings', () => {
    expect(guideOpening('Just text.')).toBe('Just text.')
  })

  it('leaves out lines that are only images or links', () => {
    expect(guideOpening('# A\n![Logo](a.svg)\n[SVG](a.svg) [PNG](a.png)\nSee [b](b).')).toBe(
      '# A\nSee [b](b).',
    )
  })
})

describe('sheetText', () => {
  it('takes the title and first paragraph', () => {
    expect(
      sheetText(skillExcerpt('# Clerk Design\n\nFor **humans** and agents.'), 'Clerk'),
    ).toEqual({
      title: 'Clerk Design',
      text: 'For humans and agents.',
      lines: 4,
    })
  })

  it('gives a long title some of the lines, and falls back to the brand', () => {
    const long = skillExcerpt('# Mintlify Landing: design system and brand\n\nText')
    expect(sheetText(long, 'Mintlify').lines).toBeLessThan(4)
    expect(sheetText([], 'Nuxt')).toMatchObject({ title: 'Nuxt', text: '' })
  })
})
