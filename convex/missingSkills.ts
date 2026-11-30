/**
 * Repairs for skills the scan hid as `missing` (see `convex/skillScan.ts`): point one at the place
 * its source moved to, or delete one that is really gone. Both refuse any skill that isn't
 * `missing`, and both return the full document as it was, to keep as a backup.
 *
 * Make the same change in `src/data/registry.ts`: the seed is keyed on `rawUrl`, so a registry entry
 * with the old URL would insert a duplicate, and one for a deleted skill would bring it back.
 */
import { ConvexError, v, type Infer } from 'convex/values'
import type { Doc } from './_generated/dataModel'
import { internalMutation, type MutationCtx } from './_generated/server'
import { githubUrlFor, isExpectedRawUrl, parseRawUrl } from './githubUrls'
import { skillSearchText } from './seed'

const vRelink = v.object({
  /** Where the directory thinks the source is now; picks the skill. */
  rawUrl: v.string(),
  /** Where it moved to. Same owner only, since the owner decides the author and the page path. */
  newRawUrl: v.string(),
  /** Frontmatter name at the new location; the install command uses it. Unset keeps the old one. */
  name: v.optional(v.string()),
  /** Extra markdown files at the new location; empty for none. Unset keeps the old ones. */
  files: v.optional(v.array(v.string())),
})

export function assertMissing(skill: Doc<'skills'> | null, rawUrl: string): Doc<'skills'> {
  if (!skill) throw new ConvexError(`No skill with rawUrl ${rawUrl}`)
  if (skill.status !== 'missing')
    throw new ConvexError(`${rawUrl} is ${skill.status}, not missing; left unchanged`)
  return skill
}

/**
 * The fields to patch when a missing skill's source moved. `slug` and `pathSlug` are never among
 * them, so the skill keeps its page URL.
 */
export function relinkPatch(
  skill: Pick<Doc<'skills'>, 'rawUrl' | 'sourceKey' | 'name' | 'description' | 'user' | 'topics'>,
  { newRawUrl, name = skill.name, files }: Infer<typeof vRelink>,
) {
  const parts = parseRawUrl(newRawUrl)
  if (!parts || !isExpectedRawUrl(newRawUrl, parts.owner, parts.repo))
    throw new ConvexError(`Not a raw GitHub SKILL.md URL: ${newRawUrl}`)
  if (parts.owner.toLowerCase() !== skill.sourceKey)
    throw new ConvexError(`${newRawUrl} belongs to another owner than ${skill.rawUrl}`)
  if (newRawUrl === skill.rawUrl) throw new ConvexError(`${newRawUrl} is already the source`)
  if (!name.trim()) throw new ConvexError('Name is empty')
  return {
    rawUrl: newRawUrl,
    githubUrl: githubUrlFor(parts),
    repo: parts.repo,
    name,
    ...(files && { files: files.length ? files : undefined }),
    searchText: skillSearchText({ ...skill, name, repo: parts.repo }),
    status: 'approved' as const,
    missingSince: undefined,
    missingScans: undefined,
    missingReason: undefined,
  }
}

const findByRawUrl = (ctx: MutationCtx, rawUrl: string) =>
  ctx.db
    .query('skills')
    .withIndex('by_rawUrl', (q) => q.eq('rawUrl', rawUrl))
    .unique()

/**
 * Lists a missing skill again from its new location. Check that the file is there first.
 * Run: npx convex run missingSkills:relink '{"rawUrl":"…","newRawUrl":"…","name":"…"}'
 */
export const relink = internalMutation({
  args: vRelink.fields,
  handler: async (ctx, args) => {
    const before = assertMissing(await findByRawUrl(ctx, args.rawUrl), args.rawUrl)
    const patch = relinkPatch(before, args)
    const taken = await findByRawUrl(ctx, args.newRawUrl)
    if (taken) throw new ConvexError(`${args.newRawUrl} is already ${taken.pathSlug ?? taken._id}`)
    await ctx.db.patch('skills', before._id, { ...patch, updatedAt: Date.now() })
    return { before, after: await ctx.db.get('skills', before._id) }
  },
})

/**
 * Deletes a missing skill. Scan findings and discovery candidates that mention it stay: they are
 * history with their own copy of its details, and candidates keep discovery from adding it again.
 * Run: npx convex run missingSkills:remove '{"rawUrl":"…"}'
 */
export const remove = internalMutation({
  args: { rawUrl: v.string() },
  handler: async (ctx, { rawUrl }) => {
    const deleted = assertMissing(await findByRawUrl(ctx, rawUrl), rawUrl)
    await ctx.db.delete('skills', deleted._id)
    return { deleted }
  },
})
