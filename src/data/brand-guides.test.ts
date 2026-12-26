import { describe, expect, it } from 'vite-plus/test'

import {
  brandGuides as guides,
  brandGuideTitle,
  downloadCommand,
  getBrandGuide,
  relatedBrandGuides,
  resolveGuideUrl,
  setupPrompt,
  sourceLabel,
} from './brand-guides.ts'
import { joinBrandGuide, parseBrandGuide, trimWebPage } from '../lib/skill-content.ts'

const guide = (slug: string) => getBrandGuide(slug)!

describe('brand guides', () => {
  it('lists each brand once', () => {
    expect(new Set(guides.map((f) => f.slug)).size).toBe(guides.length)
  })

  it('gives every guide its own title and description, short enough for search results', () => {
    const titles = guides.map((f) => `${brandGuideTitle(f)}: ${f.covers} - Deft`)
    expect(titles.filter((title) => title.length > 60)).toEqual([])
    expect(guides.filter((f) => f.summary.length > 160).map((f) => f.slug)).toEqual([])
    expect(new Set(titles).size).toBe(guides.length)
    expect(new Set(guides.map((f) => f.summary)).size).toBe(guides.length)
  })

  it('only calls a guide a DESIGN.md when it is one', () => {
    expect(brandGuideTitle(guide('nuxt'))).toBe('Nuxt DESIGN.md')
    expect(brandGuideTitle(guide('linear'))).toBe('Linear brand guidelines')
    expect(downloadCommand(guide('linear'))).toBe(
      'curl -fsSL https://linear.app/brand.md -o linear-brand-guidelines.md',
    )
  })

  it('links every guide from another one in its group', () => {
    const linked = new Set(guides.flatMap((f) => relatedBrandGuides(f).map((r) => r.slug)))
    expect(guides.filter((f) => !linked.has(f.slug))).toEqual([])
    expect(relatedBrandGuides(guide('voltagent')).map((f) => f.slug)).toEqual([
      'atlassian',
      'composio',
      'langchain-macaw',
      'mintlify',
    ])
    for (const f of guides) expect(relatedBrandGuides(f)).not.toContain(f)
  })

  it('drops the site around a guide made from a web page', () => {
    const source =
      '---\ntitle: Brand\n---\n\n[Log in](/login)\n\n# Acme\n\n## Logo\n\n```json\n{\n  "@context": "https://schema.org"\n}\n```\n\n## Navigation\n\n- [Pricing](/pricing)\n'
    expect(trimWebPage(source)).toBe('---\ntitle: Brand\n---\n\n# Acme\n\n## Logo\n')
    expect(trimWebPage('No headings here.')).toBe('No headings here.\n')
  })

  it('downloads to a guide named after the brand', () => {
    expect(downloadCommand(guide('vercel'))).toBe(
      'curl -fsSL https://vercel.com/design.md -o vercel-design.md',
    )
  })

  it('downloads the raw guide from GitHub, not the page around it', () => {
    expect(downloadCommand(guide('nvidia-elements'))).toBe(
      'curl -fsSL https://raw.githubusercontent.com/NVIDIA/elements/main/DESIGN.md -o nvidia-elements-design.md',
    )
  })

  it('adds what a site needs before it serves Markdown', () => {
    expect(downloadCommand(guide('framer'))).toContain(`-H 'Accept: text/markdown' https://`)
    expect(downloadCommand(guide('prisma'))).toContain('-A Mozilla/5.0 https://')
  })

  it('has the agent save a guide before it reads it', () => {
    for (const f of guides) expect(setupPrompt(f)).toContain(downloadCommand(f))
    expect(setupPrompt(guide('linear'))).toBe(
      'Run this in my project folder:\ncurl -fsSL https://linear.app/brand.md -o linear-brand-guidelines.md\n\nFollow linear-brand-guidelines.md wherever the Linear name or logo appears.',
    )
  })

  it('labels a guide by its site, or by its repo on GitHub', () => {
    expect(sourceLabel(guide('mintlify'))).toBe('mintlify.com/design.md')
    expect(sourceLabel(guide('nvidia-elements'))).toBe('github.com/NVIDIA/elements')
  })

  it('resolves links and images against the brand’s site', () => {
    expect(resolveGuideUrl(guide('cal'), '/font', 'href')).toBe('https://cal.com/font')
    expect(resolveGuideUrl(guide('langchain-macaw'), './CHAT.md', 'href')).toBe(
      'https://github.com/langchain-ai/macaw-design-system/blob/main/packages/components/docs/CHAT.md',
    )
    expect(resolveGuideUrl(guide('nvidia-elements'), 'logo.png', 'src')).toBe(
      'https://raw.githubusercontent.com/NVIDIA/elements/main/logo.png',
    )
    expect(resolveGuideUrl(guide('linear'), '#Naming', 'href')).toBe('#naming')
  })

  it('keeps nested tokens as written', () => {
    const source = '---\ncolors:\n  text: "#292A2E"\n---\n\n# Acme\n\n## Colors\n'
    expect(parseBrandGuide(source)).toEqual({
      frontmatter: 'colors:\n  text: "#292A2E"',
      body: '\n# Acme\n\n## Colors\n',
      toc: [{ id: 'colors', text: 'Colors', depth: 2 }],
    })
    expect(joinBrandGuide(parseBrandGuide(source))).toBe(source)
    expect(joinBrandGuide(parseBrandGuide('# Acme\n'))).toBe('# Acme\n')
  })
})
