import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { refreshGuide } from '../../convex/designMdSync.ts'
import { getBrandGuide } from '#/data/brand-guides.ts'
import { designMdTakeaways } from '#/data/design-md-takeaways.ts'
import { loadBrandGuideCopy } from './brand-guide-source.server.ts'

const { query } = vi.hoisted(() => ({ query: vi.fn() }))
vi.mock('#/lib/skill-source.server.ts', () => ({ getConvex: () => ({ query }) }))

const site = vi.fn<typeof fetch>()
const answer = (body: string, type = 'text/markdown', status = 200) =>
  site.mockImplementation(
    async () => new Response(body, { status, headers: { 'content-type': type } }),
  )

beforeEach(() => {
  query.mockReset()
  site.mockReset()
  vi.stubGlobal('fetch', site)
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => vi.unstubAllGlobals())

describe('refreshGuide', () => {
  const refresh = async (slug = 'vercel') => {
    const store = {
      save: vi.fn(async () => 'updated' as const),
      recordFailure: vi.fn(async () => null),
    }
    return { outcome: await refreshGuide(getBrandGuide(slug)!, store), ...store }
  }

  it('stores the guide as published', async () => {
    answer('# Vercel\n')
    const { outcome, save, recordFailure } = await refresh()
    expect(outcome).toBe('updated')
    expect(save).toHaveBeenCalledWith({
      slug: 'vercel',
      sourceUrl: 'https://vercel.com/design.md',
      contentHash: expect.stringMatching(/^[0-9a-f]{64}$/),
      text: '# Vercel\n',
      takeaways: designMdTakeaways.vercel,
    })
    expect(recordFailure).not.toHaveBeenCalled()
  })

  it.each([
    ['an error', 'Not found', 'text/plain', 404],
    ['a web page', '# Vercel', 'text/html; charset=utf-8', 200],
    ['a web page labelled as Markdown', '<!DOCTYPE html><p>Hi', 'text/markdown', 200],
    ['an empty file', ' \n', 'text/markdown', 200],
  ])('keeps the stored copy when the site sends %s', async (_, body, type, status) => {
    answer(body, type, status)
    const { outcome, save, recordFailure } = await refresh()
    expect(outcome).toBe('failed')
    expect(save).not.toHaveBeenCalled()
    expect(recordFailure).toHaveBeenCalledWith({ slug: 'vercel', message: expect.any(String) })
  })
})

describe('loadBrandGuideCopy', () => {
  it('reads the stored copy without asking the brand’s site', async () => {
    const stored = { text: '# Stored\n', fetchedAt: 1, takeaways: ['Design for dark first.'] }
    query.mockResolvedValue(stored)
    expect(await loadBrandGuideCopy('resend')).toEqual(stored)
    expect(site).not.toHaveBeenCalled()
  })

  it('loads from the brand’s site when Convex has no copy or no such function', async () => {
    answer('# Live\n')
    query.mockResolvedValue(null)
    expect(await loadBrandGuideCopy('nuxt')).toMatchObject({ text: '# Live\n', takeaways: [] })
    query.mockRejectedValue(new Error('Could not find public function'))
    expect(await loadBrandGuideCopy('mintlify')).toMatchObject({ text: '# Live\n', takeaways: [] })
  })

  it('looks nothing up for a guide that isn’t listed', async () => {
    expect(await loadBrandGuideCopy('acme')).toBeNull()
    expect(query).not.toHaveBeenCalled()
    expect(site).not.toHaveBeenCalled()
  })
})
