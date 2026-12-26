/**
 * Stored copies of the brand guides listed in `src/data/brand-guides.ts`. Reading is public, as the
 * guides are; writing is left to the sync (see `convex/designMdSync.ts`).
 */
import { v } from 'convex/values'
import { internalMutation, query, type QueryCtx } from './_generated/server'
import { vTakeaways } from './validators'

/** Far more guides than are listed; keeps the reads bounded. */
const MAX_GUIDES = 500

const findGuide = (ctx: QueryCtx, slug: string) =>
  ctx.db
    .query('designMds')
    .withIndex('by_slug', (q) => q.eq('slug', slug))
    .unique()

const findText = (ctx: QueryCtx, slug: string) =>
  ctx.db
    .query('designMdContents')
    .withIndex('by_slug', (q) => q.eq('slug', slug))
    .unique()

/** Which guides are stored, how fresh they are and their takeaways, without their texts. */
export const list = query({
  args: {},
  handler: async (ctx) => {
    const guides = await ctx.db.query('designMds').withIndex('by_slug').take(MAX_GUIDES)
    return guides.map(({ slug, fetchedAt, takeaways }) => ({
      slug,
      fetchedAt,
      takeaways: takeaways?.points ?? [],
    }))
  },
})

/** One guide's text and takeaways. Null when there's no stored copy. */
export const get = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const guide = await findGuide(ctx, slug)
    const stored = guide && (await findText(ctx, slug))
    if (!stored) return null
    const { fetchedAt, takeaways } = guide
    return { text: stored.text, fetchedAt, takeaways: takeaways?.points ?? [] }
  },
})

/** Stores a guide that has just loaded. The text is only written when it changed. */
export const save = internalMutation({
  args: {
    slug: v.string(),
    sourceUrl: v.string(),
    contentHash: v.string(),
    text: v.string(),
    takeaways: v.optional(vTakeaways),
  },
  handler: async (ctx, { slug, sourceUrl, contentHash, text, takeaways }) => {
    const now = Date.now()
    const guide = await findGuide(ctx, slug)
    if (!guide) {
      const times = { fetchedAt: now, changedAt: now }
      await ctx.db.insert('designMds', { slug, sourceUrl, contentHash, takeaways, ...times })
      await ctx.db.insert('designMdContents', { slug, text })
      return 'added' as const
    }

    const changed = guide.contentHash !== contentHash
    await ctx.db.patch('designMds', guide._id, {
      sourceUrl,
      contentHash,
      takeaways,
      fetchedAt: now,
      lastError: undefined,
      ...(changed && { changedAt: now }),
    })
    if (!changed) return 'unchanged' as const

    const stored = await findText(ctx, slug)
    if (stored) await ctx.db.patch('designMdContents', stored._id, { text })
    else await ctx.db.insert('designMdContents', { slug, text })
    return 'updated' as const
  },
})

/** Notes why a refresh failed. The stored copy stays as it was. */
export const recordFailure = internalMutation({
  args: { slug: v.string(), message: v.string() },
  handler: async (ctx, { slug, message }) => {
    const guide = await findGuide(ctx, slug)
    if (guide) {
      await ctx.db.patch('designMds', guide._id, { lastError: { message, at: Date.now() } })
    }
    return null
  },
})

/** Deletes stored guides that are no longer listed. */
export const removeUnlisted = internalMutation({
  args: { listed: v.array(v.string()) },
  handler: async (ctx, { listed }) => {
    const guides = await ctx.db.query('designMds').withIndex('by_slug').take(MAX_GUIDES)
    const removed = guides.filter((guide) => !listed.includes(guide.slug))
    for (const { _id, slug } of removed) {
      const stored = await findText(ctx, slug)
      if (stored) await ctx.db.delete('designMdContents', stored._id)
      await ctx.db.delete('designMds', _id)
    }
    return removed.map((guide) => guide.slug)
  },
})
