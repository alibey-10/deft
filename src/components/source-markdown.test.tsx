import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'

import { isRelative, SourceMarkdown } from './source-markdown.tsx'

const render = (markdown: string, base = 'https://example.com/repo/skill/') =>
  renderToStaticMarkup(
    <SourceMarkdown
      markdown={markdown}
      resolve={(url) => (isRelative(url) ? new URL(url, base).toString() : url)}
    />,
  )

describe('links in a source file', () => {
  it('resolves every way of writing a relative path', () => {
    const html = render('[a](references/a.md) [b](./b.md) [c](../c.md) [d](d.md#part)')
    expect(html).toContain('href="https://example.com/repo/skill/references/a.md"')
    expect(html).toContain('href="https://example.com/repo/skill/b.md"')
    expect(html).toContain('href="https://example.com/repo/c.md"')
    expect(html).toContain('href="https://example.com/repo/skill/d.md#part"')
    expect(html).not.toContain('[blocked]')
  })

  it('resolves images', () => {
    expect(render('![shot](assets/shot.png)')).toContain(
      'src="https://example.com/repo/skill/assets/shot.png"',
    )
  })

  it('resolves against the file being shown, not the one before it', () => {
    render('[a](a.md)', 'https://example.com/first/')
    expect(render('[a](a.md)', 'https://example.com/second/')).toContain(
      'href="https://example.com/second/a.md"',
    )
  })

  it('drops links and images with an unsafe protocol', () => {
    const html = render(
      '[a](javascript:alert(1)) [b](vbscript:x) [c](file:///etc/passwd) [d](data:text/html,x) ![e](javascript:x)\n\n<a href="JaVaScript:alert(1)">f</a> <a href="java&#10;script:alert(1)">g</a> <img src="x.png" onerror="alert(1)">',
    )
    expect(html).not.toMatch(/(javascript|vbscript|file|data|script):|onerror/i)
  })
})
