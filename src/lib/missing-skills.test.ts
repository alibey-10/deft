import { ConvexError } from 'convex/values'
import { describe, expect, it } from 'vite-plus/test'

import type { Doc } from '../../convex/_generated/dataModel'
import { assertMissing, relinkPatch } from '../../convex/missingSkills.ts'

const RAW = 'https://raw.githubusercontent.com'
const skill = {
  slug: 'stitch',
  pathSlug: 'acme/stitch',
  user: 'Acme',
  sourceKey: 'acme',
  repo: 'skills',
  rawUrl: `${RAW}/Acme/skills/main/skills/stitch/SKILL.md`,
  githubUrl: 'https://github.com/Acme/skills/blob/main/skills/stitch/SKILL.md',
  name: 'stitch',
  description: 'Sews things.',
  topics: ['taste'],
  files: ['DESIGN.md'],
  status: 'missing',
  missingSince: 1,
  missingScans: 2,
  missingReason: 'file-not-found',
} as unknown as Doc<'skills'>
const newRawUrl = `${RAW}/Acme/classics/main/skills/ax-stitch/SKILL.md`
const relink = (args: Partial<Parameters<typeof relinkPatch>[1]> = {}) =>
  relinkPatch(skill, { rawUrl: skill.rawUrl, newRawUrl, ...args })

describe('assertMissing', () => {
  it('returns a missing skill', () => {
    expect(assertMissing(skill, skill.rawUrl)).toBe(skill)
  })

  it('refuses an unknown skill', () => {
    expect(() => assertMissing(null, skill.rawUrl)).toThrowError(ConvexError)
  })

  it.each(['approved', 'pending', 'rejected'] as const)('refuses a skill that is %s', (status) => {
    expect(() => assertMissing({ ...skill, status }, skill.rawUrl)).toThrowError(ConvexError)
  })
})

describe('relinkPatch', () => {
  it('follows the source and lists the skill again', () => {
    expect(relink({ name: 'ax-stitch' })).toEqual({
      rawUrl: newRawUrl,
      githubUrl: 'https://github.com/Acme/classics/blob/main/skills/ax-stitch/SKILL.md',
      repo: 'classics',
      name: 'ax-stitch',
      searchText: 'ax-stitch Sews things. Acme classics taste',
      status: 'approved',
      missingSince: undefined,
      missingScans: undefined,
      missingReason: undefined,
    })
  })

  it('clears the missing fields rather than leaving them out', () => {
    expect(Object.keys(relink())).toEqual(
      expect.arrayContaining(['missingSince', 'missingScans', 'missingReason']),
    )
  })

  it('keeps the page URL', () => {
    expect(relink({ name: 'ax-stitch' })).not.toHaveProperty('slug')
    expect(relink({ name: 'ax-stitch' })).not.toHaveProperty('pathSlug')
  })

  it('keeps the name and files unless given', () => {
    expect(relink().name).toBe('stitch')
    expect(relink()).not.toHaveProperty('files')
    expect(relink({ files: ['a.md'] }).files).toEqual(['a.md'])
    expect(relink({ files: [] })).toHaveProperty('files', undefined)
  })

  it.each([
    ['another owner', `${RAW}/Other/skills/main/stitch/SKILL.md`],
    ['the same URL', skill.rawUrl],
    ['another host', 'https://example.com/Acme/skills/main/stitch/SKILL.md'],
    ['a file that is not SKILL.md', `${RAW}/Acme/skills/main/stitch/README.md`],
    ['path traversal', `${RAW}/Acme/skills/main/../../Other/evil/main/SKILL.md`],
    ['a query string', `${newRawUrl}?token=1`],
  ])('refuses %s', (_label, url) => {
    expect(() => relink({ newRawUrl: url })).toThrowError(ConvexError)
  })

  it('refuses an empty name', () => {
    expect(() => relink({ name: ' ' })).toThrowError(ConvexError)
  })
})
