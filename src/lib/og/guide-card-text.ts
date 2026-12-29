import { brandGuideTitle, type BrandGuide } from '#/data/brand-guides.ts'
import { measure, NAME_WIDTH, type Block } from '#/lib/og/skill-card-text.ts'

const TITLE_SIZE = 96

/** The brand over what its file is, always two lines, at the largest size both fit. */
export function fitGuideTitle(guide: BrandGuide) {
  const lines = [guide.brand, brandGuideTitle(guide).slice(guide.brand.length + 1)]
  const widest = Math.max(...lines.map((line) => measure(line, 1)))
  return { lines, size: Math.min(TITLE_SIZE, Math.floor(NAME_WIDTH / widest)) }
}

const FENCE = /^\s*(`{3,}|~{3,})/
/** A line that is only images and links, which are pictures and buttons on the brand's own page. */
const ONLY_LINKS = /^\s*(!?\[[^\]]*\]\([^)]*\)\s*)+$/

/**
 * A guide from its first heading on. Some open with notes to agents about the brand's site, which
 * say nothing about the guide.
 */
export function guideOpening(markdown: string) {
  const lines = markdown.split(/\r?\n/)
  let fenced = false
  const heading = lines.findIndex((line) => {
    if (FENCE.test(line)) fenced = !fenced
    return !fenced && /^\s{0,3}#{1,6}\s/.test(line)
  })
  return lines
    .slice(Math.max(0, heading))
    .filter((line) => !ONLY_LINKS.test(line))
    .join('\n')
}

export const SHEET_TITLE_SIZE = 29
export const SHEET_TEXT_WIDTH = 190

/** How many lines a sheet's title takes, broken between words. */
function countLines(title: string) {
  let [lines, line] = [1, '']
  for (const word of title.split(' ')) {
    const longer = line ? `${line} ${word}` : word
    if (line && measure(longer, SHEET_TITLE_SIZE) > SHEET_TEXT_WIDTH) {
      lines++
      line = word
    } else line = longer
  }
  return lines
}

/** What a small sheet shows of a guide: its title and first paragraph, cut to the lines there's room for. */
export function sheetText(excerpt: Block[], brand: string) {
  const heading = excerpt.find((block) => block.type === 'heading')
  const text = excerpt.find((block) => block.type === 'text')
  const title = heading?.text ?? brand
  return {
    title,
    text: text?.words.map((word) => word.text + (word.space ? ' ' : '')).join('') ?? '',
    lines: Math.max(1, Math.min(4, 6 - countLines(title))),
  }
}
