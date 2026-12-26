/**
 * Brand guide sync: loads every guide listed in `src/data/brand-guides.ts` from its brand's site
 * and stores it with its takeaways (see `convex/designMds.ts`). Only listed URLs are fetched. A guide that doesn't
 * load keeps the copy it had.
 *
 * Runs every 5 days (see `convex/crons.ts`). Manual run: npx convex run designMdSync:sync
 */
import { brandGuides, type BrandGuide } from '../src/data/brand-guides'
import { designMdTakeaways, type Takeaways } from '../src/data/design-md-takeaways'
import { fetchGuideText, guideSourceUrl } from '../src/lib/brand-guide-fetch'
import { internal } from './_generated/api'
import { internalAction } from './_generated/server'
import { eachLimited } from './github'

const CONCURRENCY = 5

type GuideCopy = {
  slug: string
  sourceUrl: string
  contentHash: string
  text: string
  takeaways?: Takeaways
}
type Saved = 'added' | 'updated' | 'unchanged'

/** Where a refresh writes to. The sync passes mutations; tests pass a stand-in. */
type Store = {
  save: (copy: GuideCopy) => Promise<Saved>
  recordFailure: (failure: { slug: string; message: string }) => Promise<unknown>
}

async function sha256(text: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** Loads one guide and stores it, or notes why it couldn't without touching the stored copy. */
export async function refreshGuide(guide: BrandGuide, store: Store): Promise<Saved | 'failed'> {
  const { slug } = guide
  try {
    const text = await fetchGuideText(guide)
    const contentHash = await sha256(text)
    const takeaways = designMdTakeaways[slug]
    if (takeaways?.contentHash !== contentHash) {
      console.warn(`${slug}: the takeaways were not written from this version of the file`)
    }
    const sourceUrl = guideSourceUrl(guide)
    return await store.save({ slug, sourceUrl, contentHash, text, takeaways })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.warn(`${slug}: ${message}`)
    await store.recordFailure({ slug, message: message.slice(0, 300) })
    return 'failed'
  }
}

export const sync = internalAction({
  args: {},
  handler: async (ctx) => {
    const removed: string[] = await ctx.runMutation(internal.designMds.removeUnlisted, {
      listed: brandGuides.map((guide) => guide.slug),
    })
    const result: Record<Saved | 'failed' | 'removed', string[]> = {
      added: [],
      updated: [],
      unchanged: [],
      failed: [],
      removed,
    }
    await eachLimited(brandGuides, CONCURRENCY, async (guide) => {
      const outcome = await refreshGuide(guide, {
        save: (copy) => ctx.runMutation(internal.designMds.save, copy),
        recordFailure: (failure) => ctx.runMutation(internal.designMds.recordFailure, failure),
      })
      result[outcome].push(guide.slug)
    })
    return result
  },
})
