import { beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { loadSkillMarkdown } from '../skill-source.server.ts'
import { handleMcpPost } from './handler.server.ts'

const { query } = vi.hoisted(() => ({ query: vi.fn() }))
vi.mock('#/lib/skill-source.server.ts', () => ({
  getConvex: () => ({ query }),
  loadSkillMarkdown: vi.fn(),
}))

const FETCHED_AT = Date.UTC(2026, 0, 2)

async function call(name: string, args: unknown) {
  const response = await handleMcpPost(
    new Request('https://deft.test/mcp', {
      method: 'POST',
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name, arguments: args },
      }),
    }),
  )
  const { result } = (await response.json()) as {
    result: { isError?: boolean; content: { text: string }[]; structuredContent: any }
  }
  return { error: result.isError ? result.content[0].text : null, output: result.structuredContent }
}

beforeEach(() => {
  query.mockReset()
})

describe('get_skill', () => {
  // The name to install isn't always the end of the slug.
  const listed = { pathSlug: 'acme/forms', name: 'acme-forms', user: 'acme', repo: 'skills' }
  const source = { url: 'https://acme.test/SKILL.md', text: '# Forms', files: ['tips.md'] }

  it('returns the skill with its install command', async () => {
    query.mockResolvedValue({ skills: [{ ...listed, pathSlug: 'acme/other' }, listed] })
    vi.mocked(loadSkillMarkdown).mockResolvedValue(source)
    const { output } = await call('get_skill', { pathSlug: 'acme/forms' })
    expect(output).toMatchObject({
      markdown: '# Forms',
      files: ['tips.md'],
      install: 'npx skills add https://github.com/acme/skills --skill acme-forms',
    })
  })

  it('points to search_skills when there’s no such skill', async () => {
    query.mockResolvedValue({ skills: [listed] })
    vi.mocked(loadSkillMarkdown).mockResolvedValue(null)
    expect((await call('get_skill', { pathSlug: 'acme/nope' })).error).toContain('search_skills')
  })
})

describe('get_design_md', () => {
  it('reads a long file to the end, one part at a time', async () => {
    const text = 'A line of the guide.\n'.repeat(4000)
    query.mockResolvedValue({ text, fetchedAt: FETCHED_AT, takeaways: [] })
    let read = ''
    let offset: number | null = 0
    while (offset !== null) {
      const { output } = await call('get_design_md', { slug: 'vercel', offset })
      expect(output).toMatchObject({
        slug: 'vercel',
        kind: 'design-md',
        url: 'https://deft.test/design-md/vercel',
        sourceUrl: 'https://vercel.com/design.md',
        fetchedAt: '2026-01-02T00:00:00.000Z',
        totalChars: text.length,
      })
      read += output.markdown
      offset = output.nextOffset
    }
    expect(read).toBe(text)
    expect((await call('get_design_md', { slug: 'vercel', offset: text.length })).error).toContain(
      'past the end',
    )
  })

  it('turns down a slug that isn’t listed without looking anything up', async () => {
    expect((await call('get_design_md', { slug: '../vercel' })).error).toContain('search_design_md')
    expect((await call('get_design_md', { slug: '' })).error).toContain('Invalid arguments')
    expect((await call('get_design_md', { slug: 'vercel', offset: -1 })).error).toContain(
      'Invalid arguments',
    )
    expect(query).not.toHaveBeenCalled()
  })
})

describe('search_design_md', () => {
  it('sends each guide’s stored takeaways', async () => {
    const takeaways = ['Always write Linear with a capital L.']
    query.mockResolvedValue([{ slug: 'linear', fetchedAt: FETCHED_AT, takeaways }])
    const { output } = await call('search_design_md', { query: 'linear' })
    expect(output.results[0]).toMatchObject({ takeaways, fetchedAt: '2026-01-02T00:00:00.000Z' })
  })

  it('still lists guides when Convex can’t say when they were fetched', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    query.mockRejectedValue(new Error('Could not find public function'))
    const { output } = await call('search_design_md', { query: 'linear' })
    expect(output.results[0]).toMatchObject({
      slug: 'linear',
      kind: 'guidelines',
      takeaways: [],
      fetchedAt: null,
    })
  })
})
