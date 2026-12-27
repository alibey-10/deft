import { describe, expect, it } from 'vite-plus/test'

import { headingIds, parseSkill } from './skill-content.ts'

const toc = (body: string) => parseSkill(body).toc
const texts = (body: string) => toc(body).map((entry) => entry.text)

describe('table of contents', () => {
  it('keeps what a code span holds', () => {
    expect(texts('## Using `<Sequence>` inside `<ThreeCanvas>`')).toEqual([
      'Using <Sequence> inside <ThreeCanvas>',
    ])
    expect(texts('## `<dialog>`')).toEqual(['<dialog>'])
    expect(texts('## The `*` and `a_b_c` cases')).toEqual(['The * and a_b_c cases'])
  })

  it('strips inline markdown around the text', () => {
    expect(texts('## **Bold** and _quiet_ *words* ##')).toEqual(['Bold and quiet words'])
    expect(texts('## See [the `docs`](https://example.com)')).toEqual(['See the docs'])
    expect(texts('## Use snake_case_names')).toEqual(['Use snake_case_names'])
    expect(texts('## Q&amp;A \\_now\\_')).toEqual(['Q&A _now_'])
    expect(texts('## Line<br> break')).toEqual(['Line break'])
  })

  it('gives repeated headings their own ids', () => {
    const body = '## Example\n\ntext\n\n## Example\n\n### Example\n'
    expect(toc(body).map((entry) => entry.id)).toEqual(['example', 'example-1', 'example-2'])
    expect([...headingIds(body)]).toEqual([
      [1, 'example'],
      [5, 'example-1'],
      [7, 'example-2'],
    ])
  })

  it('ignores headings in code blocks and comments', () => {
    expect(texts('````md\n```js\n```\n## Inside\n````\n## Outside')).toEqual(['Outside'])
    expect(texts('```md\n## Inside\n```js\n## Still inside\n```\n## Outside')).toEqual(['Outside'])
    expect(texts('<!--\n## Hidden\n-->\n## Shown')).toEqual(['Shown'])
  })

  it('strips leading YAML frontmatter from body while keeping headings', () => {
    const source = [
      '---',
      'name: example-skill',
      'license: MIT',
      'compatibility: Requires Expo SDK 54-58.',
      '---',
      '## Usage',
      '',
      'Run the skill.',
    ].join('\n')
    expect(parseSkill(source)).toEqual({
      body: '## Usage\n\nRun the skill.',
      toc: [{ id: 'usage', text: 'Usage', depth: 2 }],
    })
  })
})
