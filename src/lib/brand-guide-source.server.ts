import { api } from '../../convex/_generated/api'
import { getBrandGuide, type BrandGuide } from '#/data/brand-guides.ts'
import { fetchGuideText } from '#/lib/brand-guide-fetch.ts'
import { getConvex } from '#/lib/skill-source.server.ts'

export type BrandGuideCopy = {
  text: string
  /** When the text was loaded from the brand's site. */
  fetchedAt: number
  /** Lessons from the guide, in Deft's words. Only stored copies have one. */
  takeaways: string[]
}

const cache = new Map<string, { copy: BrandGuideCopy; expires: number }>()
const TTL_MS = 10 * 60 * 1000

/** The copy in Convex. Null when there's none, or when Convex can't answer. */
async function loadStoredCopy(slug: string): Promise<BrandGuideCopy | null> {
  try {
    return await getConvex().query(api.designMds.get, { slug })
  } catch (error) {
    console.warn(`No stored copy of the ${slug} guide, loading it from its site.`, error)
    return null
  }
}

const loadLiveCopy = async (guide: BrandGuide): Promise<BrandGuideCopy> => ({
  text: await fetchGuideText(guide),
  fetchedAt: Date.now(),
  takeaways: [],
})

/**
 * Load a listed brand guide: the copy stored in Convex, or straight from its brand's site when
 * there's none. Only URLs in `brandGuideGroups` are fetched, never arbitrary input. Returns null
 * when the guide isn't listed. If both fail, an older copy is used when there is one.
 */
export async function loadBrandGuideCopy(slug: string): Promise<BrandGuideCopy | null> {
  const guide = getBrandGuide(slug)
  if (!guide) return null

  const cached = cache.get(slug)
  if (cached && cached.expires > Date.now()) return cached.copy

  try {
    const copy = (await loadStoredCopy(slug)) ?? (await loadLiveCopy(guide))
    cache.set(slug, { copy, expires: Date.now() + TTL_MS })
    return copy
  } catch (error) {
    if (cached) return cached.copy
    throw error
  }
}
