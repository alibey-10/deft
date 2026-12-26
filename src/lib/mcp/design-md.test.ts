import { describe, expect, it } from 'vite-plus/test'

import { brandGuides } from '#/data/brand-guides.ts'
import { searchBrandGuides, textPart } from './design-md.ts'

const slugs = (...args: Parameters<typeof searchBrandGuides>) =>
  searchBrandGuides(...args).map((guide) => guide.slug)

describe('searchBrandGuides', () => {
  it('lists every guide without a query, or with one that fits them all', () => {
    expect(slugs()).toHaveLength(brandGuides.length)
    expect(slugs(' ')).toHaveLength(brandGuides.length)
    expect(slugs('design.md examples')).toHaveLength(brandGuides.length)
  })

  it('finds a brand however its name is typed', () => {
    expect(slugs('Vercel DESIGN.md')[0]).toBe('vercel')
    expect(slugs('linear design.md')[0]).toBe('linear')
    expect(slugs('cal.com')[0]).toBe('cal')
    expect(slugs('eleven labs')).toEqual(['elevenlabs'])
  })

  it('finds guides by what they cover, singular or plural', () => {
    expect(slugs('motion')).toContain('mintlify')
    expect(slugs('texture')).toEqual(slugs('textures'))
    expect(slugs('texture')).toContain('resend')
  })

  it('returns nothing for a brand that isn’t listed, rather than something close', () => {
    expect(slugs('acme design system')).toEqual([])
  })

  it('tells full files from brand guidelines', () => {
    expect(slugs('', 'design-md')).toContain('vercel')
    expect(slugs('', 'design-md')).not.toContain('linear')
    expect(slugs('', 'guidelines')).toContain('linear')
    expect(slugs('', 'guidelines')).not.toContain('vercel')
  })
})

describe('textPart', () => {
  const read = (text: string, max: number) => {
    const parts: string[] = []
    let offset: number | null = 0
    while (offset !== null) {
      const { part, nextOffset } = textPart(text, offset, max)
      expect(part.length).toBeGreaterThan(0)
      expect(part.length).toBeLessThanOrEqual(max)
      parts.push(part)
      offset = nextOffset
    }
    return parts
  }

  it('adds up to the whole file, with parts ending after a line', () => {
    const text = Array.from({ length: 200 }, (_, i) => `- rule ${i}: ${'x'.repeat(i)}`).join('\n')
    const parts = read(text, 500)
    expect(parts.join('')).toBe(text)
    expect(parts.slice(0, -1).every((part) => part.endsWith('\n'))).toBe(true)
  })

  it('returns a short file in one part', () => {
    expect(textPart('# Acme\n', 0, 7)).toEqual({ part: '# Acme\n', nextOffset: null })
  })

  it('gets through a line longer than a part without splitting an emoji', () => {
    const text = `a${'🎨'.repeat(20)}`
    const parts = read(text, 10)
    expect(parts.join('')).toBe(text)
    expect(parts.every((part) => !/^[\uDC00-\uDFFF]/.test(part))).toBe(true)
  })
})
