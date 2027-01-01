import { describe, expect, it } from 'vite-plus/test'

import { brandGuides, getBrandGuideGroup } from './brand-guides.ts'
import { designMdTakeaways } from './design-md-takeaways.ts'

/** Words that would tie a takeaway to one listed brand, without the ones everyone uses. */
const brandWords = brandGuides
  .flatMap((guide) => [guide.brand, ...guide.brand.split(' ')])
  .filter((word) => !['AI', 'Default'].includes(word))

describe('designMdTakeaways', () => {
  it('covers every listed guide and no others', () => {
    expect(Object.keys(designMdTakeaways).sort()).toEqual(brandGuides.map((g) => g.slug).sort())
  })

  it.each(brandGuides.map((guide) => [guide.slug, guide] as const))(
    '%s has short, distinct sentences that fit any brand',
    (slug, guide) => {
      const { points, contentHash } = designMdTakeaways[slug]!
      expect(contentHash).toMatch(/^[0-9a-f]{64}$/)
      expect(new Set(points).size).toBe(points.length)
      expect(points.length).toBeLessThanOrEqual(10)
      expect(points.length).toBeGreaterThanOrEqual(
        getBrandGuideGroup(guide).kind === 'design-md' ? 10 : 3,
      )
      for (const point of points) {
        expect(point.length).toBeLessThanOrEqual(60)
        expect(brandWords.filter((word) => point.includes(word))).toEqual([])
        expect(point).toMatch(/^[^'"—;]+\.$/)
      }
    },
  )
})
