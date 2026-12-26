import {
  brandGuides,
  brandGuideTitle,
  getBrandGuideGroup,
  type BrandGuide,
  type BrandGuideGroup,
} from '#/data/brand-guides.ts'

/** A full DESIGN.md, or shorter guidelines about a brand's logo, colors and name. */
export const guideKinds = ['design-md', 'guidelines'] as const satisfies GuideKind[]
type GuideKind = BrandGuideGroup['kind']

/** Words in a search that fit every guide, so they say nothing about which one is meant. */
const FILLER = new Set(
  'a an and brand design example file for from guide guideline in md of official system the'.split(
    ' ',
  ),
)

/** Lower-case words without a plural "s", so "colors" finds "color" and the other way around. */
const toWords = (text: string) =>
  (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).map((word) =>
    word.length > 3 && !word.endsWith('ss') ? word.replace(/s$/, '') : word,
  )

const startsAny = (words: string[], start: string) => words.some((word) => word.startsWith(start))

/**
 * Listed guides that match every word of `query`, brand matches first. Without a query, or with
 * one like "design.md examples" that fits them all, returns every guide.
 */
export function searchBrandGuides(query = '', kind?: GuideKind): BrandGuide[] {
  const guides = brandGuides.filter((guide) => !kind || getBrandGuideGroup(guide).kind === kind)
  const wanted = toWords(query).filter((word) => !FILLER.has(word))
  if (!wanted.length) return guides

  return guides
    .flatMap((guide) => {
      const brand = toWords(`${guide.brand} ${guide.slug}`)
      const rest = toWords(`${guide.description} ${guide.covers} ${guide.summary}`)
      // "eleven labs" is ElevenLabs.
      const isBrand =
        wanted.every((word) => startsAny(brand, word)) || startsAny(brand, wanted.join(''))
      const matches = isBrand || wanted.every((word) => startsAny([...brand, ...rest], word))
      return matches ? [{ guide, isBrand }] : []
    })
    .sort((a, b) => Number(b.isBrand) - Number(a.isBrand))
    .map(({ guide }) => guide)
}

/** What an agent needs to know about a guide before reading it. */
export const describeGuide = (
  guide: BrandGuide,
  origin: string,
  stored?: { fetchedAt: number; takeaways: string[] },
) => ({
  slug: guide.slug,
  brand: guide.brand,
  title: brandGuideTitle(guide),
  kind: getBrandGuideGroup(guide).kind,
  description: guide.summary,
  takeaways: stored?.takeaways ?? [],
  url: `${origin}/design-md/${guide.slug}`,
  sourceUrl: guide.href,
  fetchedAt: stored ? new Date(stored.fetchedAt).toISOString() : null,
})

/**
 * One part of a long text, from `offset` and at most `max` characters. Ends after a line where it
 * can. The parts add up to the whole text; `nextOffset` is null on the last one.
 */
export function textPart(text: string, offset: number, max: number) {
  let end = Math.min(offset + max, text.length)
  if (end < text.length) {
    const lineEnd = text.lastIndexOf('\n', end - 1) + 1
    if (lineEnd > offset) end = lineEnd
    // Don't cut an emoji in half.
    else if (/[\uD800-\uDBFF]/.test(text[end - 1]) && end - 1 > offset) end -= 1
  }
  return { part: text.slice(offset, end), nextOffset: end < text.length ? end : null }
}
