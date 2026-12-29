import { describe, expect, it } from 'vite-plus/test'

import { cardExcerpt, fitName, isDrawable, skillExcerpt, slashName } from './skill-card-text.ts'

describe('slashName', () => {
  it('puts a slash before the name', () => {
    expect(
      slashName({ name: 'better-typography', pathSlug: 'jakubkrehel/better-typography' }),
    ).toBe('/better-typography')
  })

  it('uses the slug from the URL when the name is not one', () => {
    expect(slashName({ name: 'stitch::react-native', pathSlug: 'google/react-native' })).toBe(
      '/react-native',
    )
    expect(slashName({ name: 'Brand Guidelines Generator', pathSlug: 'a/brand' })).toBe('/brand')
  })
})

describe('fitName', () => {
  it('sets short names larger than long ones', () => {
    expect(fitName('/typeset')).toEqual({ size: 96, lines: ['/typeset'] })
    expect(fitName('/better-typography')).toEqual({ size: 80, lines: ['/better-', 'typography'] })
    expect(fitName('/cinematic-gsap-lenis-motion-system').size).toBeLessThan(80)
  })

  it('breaks only after hyphens while the parts fit', () => {
    const { lines } = fitName('/generate-reference-inspired-brand-worlds')
    expect(lines.join('')).toBe('/generate-reference-inspired-brand-worlds')
    for (const line of lines.slice(0, -1)) expect(line.endsWith('-')).toBe(true)
  })

  it('splits and shortens a name nothing else can fit', () => {
    const { lines } = fitName(`/${'w'.repeat(300)}`)
    expect(lines).toHaveLength(5)
    expect(lines.at(-1)?.endsWith('…')).toBe(true)
  })
})

describe('skillExcerpt', () => {
  const words = (markdown: string) =>
    skillExcerpt(markdown).map((block) =>
      block.type === 'heading'
        ? block.text
        : block.words.map((w) => w.text + (w.space ? ' ' : '')).join(''),
    )

  it('reads headings, paragraphs and lists', () => {
    expect(skillExcerpt('# Title\nFirst line\nsame paragraph\n\n- one\n2. two')).toEqual([
      { type: 'heading', level: 1, text: 'Title' },
      {
        type: 'text',
        words: [
          { text: 'First', space: true },
          { text: 'line', space: true },
          { text: 'same', space: true },
          { text: 'paragraph' },
        ],
      },
      { type: 'item', words: [{ text: 'one' }] },
      { type: 'item', marker: '2.', words: [{ text: 'two' }] },
    ])
  })

  it('marks code and bold, and keeps punctuation against them', () => {
    expect(skillExcerpt('Use **bold** and `code`.')).toEqual([
      {
        type: 'text',
        words: [
          { text: 'Use', space: true },
          { text: 'bold', bold: true, space: true },
          { text: 'and', space: true },
          { text: 'code', code: true },
          { text: '.' },
        ],
      },
    ])
  })

  it('shows links as their text and drops emphasis marks', () => {
    expect(words('See [the *guide*](a.md), _now_, for snake_case.')).toEqual([
      'See the guide, now, for snake_case.',
    ])
  })

  it('leaves out code blocks, comments, tables, rules and HTML', () => {
    expect(
      words('```sh\n# not a heading\n```\n<!-- a\nb -->\n| a | b |\n\n---\n<div>\n\nText'),
    ).toEqual(['Text'])
  })

  it('reads quotes as text, without their GitHub label', () => {
    expect(words('> [!NOTE]\n> Mind this.\n> - and this')).toEqual(['Mind this.', 'and this'])
  })

  it('drops emoji, and blocks in a script the fonts lack', () => {
    expect(words('## 🚀 Start here\n\n设计技能让界面更好\n\nPlain')).toEqual([
      'Start here',
      'Plain',
    ])
    expect(isDrawable('花叔')).toBe(false)
    expect(isDrawable('José')).toBe(true)
  })

  it('stops once there is enough to fill the card', () => {
    expect(skillExcerpt('A sentence of some length.\n\n'.repeat(500)).length).toBeLessThan(40)
  })
})

describe('cardExcerpt', () => {
  const description = 'What the skill does, in a sentence.'

  it('shows the opening of the file', () => {
    expect(cardExcerpt('# Title\n\nShort.', description)[0]).toEqual({
      type: 'heading',
      level: 1,
      text: 'Title',
    })
  })

  it('shows the description when the file is missing or in a script the fonts lack', () => {
    expect(cardExcerpt(undefined, description)).toEqual(skillExcerpt(description))
    expect(cardExcerpt('# 设计技能让界面更好\n\n`git tag`', description)).toEqual(
      skillExcerpt(description),
    )
  })

  it('never leaves the frame empty', () => {
    const fallback = [{ type: 'heading', level: 1, text: 'Read the full skill on Deft' }]
    expect(cardExcerpt('设计技能 `git`', '动效')).toEqual(fallback)
    // Some descriptions are only a stray `>` from the file's front matter.
    expect(cardExcerpt(undefined, '>')).toEqual(fallback)
  })
})
