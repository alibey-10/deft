/** A run of text that never breaks across lines. `space` is whether one follows it. */
export type Word = { text: string; bold?: boolean; code?: boolean; space?: boolean }

export type Block =
  | { type: 'heading'; level: number; text: string }
  | { type: 'text'; words: Word[] }
  | { type: 'item'; marker?: string; words: Word[] }

/** Anything the card's fonts can't draw, which would come out as empty boxes. */
const UNDRAWABLE =
  /[^\u0020-\u007e\u00a0-\u017e\u2013-\u2015\u2018-\u201a\u201c-\u201e\u2020-\u2022\u2026\u2030\u2039\u203a\u20ac\u2122\u2190\u2192\u2212\u2248\u2260\u2264\u2265]/gu

export const isDrawable = (text: string) => text.search(UNDRAWABLE) === -1

/** The text without what can't be drawn, or nothing when that was too much of it to make sense. */
function drawable(text: string) {
  const kept = text.replace(UNDRAWABLE, '').replace(/\s+/g, ' ').trim()
  return kept.length >= text.trim().length * 0.7 ? kept : ''
}

/** How the skill is called in an agent: its name, or its URL's when the name isn't a plain slug. */
export function slashName({ name, pathSlug }: { name: string; pathSlug: string }) {
  return `/${/^[\w.-]+$/.test(name) ? name : pathSlug.split('/').at(-1)}`
}

/** Advance widths of Hanken Grotesk 500 in thousandths of an em, for the characters in a name. */
const WIDTHS = new Map(
  Object.entries({
    ij: 232,
    '.': 240,
    I: 252,
    ' ': 260,
    l: 269,
    '-': 327,
    f: 339,
    t: 353,
    r: 413,
    '/': 419,
    _: 434,
    sz: 472,
    L: 498,
    gc: 519,
    vxy: 527,
    aek: 542,
    hnu: 553,
    JP: 557,
    '0123456789': 560,
    FS: 568,
    o: 575,
    bdpq: 583,
    ET: 586,
    RBYZ: 610,
    AKXUV: 661,
    DHN: 683,
    CG: 732,
    OQ: 778,
    w: 750,
    m: 833,
    M: 845,
    W: 964,
  }).flatMap(([chars, width]) => Array.from(chars, (char) => [char, width] as const)),
)
/** For any other character: wider than most of them. */
const WIDE = 760

export const NAME_TRACKING = -0.035
export const NAME_WIDTH = 572

/** About how wide a line of a name is, in pixels. */
export const measure = (text: string, size: number) =>
  Array.from(text).reduce(
    (sum, char) => sum + (WIDTHS.get(char) ?? WIDE) / 1000 + NAME_TRACKING,
    0,
  ) * size

/** Sizes to try, each with the most lines it may take. */
const NAME_SIZES = [
  { size: 96, lines: 1 },
  { size: 80, lines: 2 },
  { size: 72, lines: 3 },
  { size: 64, lines: 3 },
  { size: 56, lines: 4 },
  { size: 48, lines: 5 },
]

/** Breaks a name after its hyphens, or inside a part that is too long for a line of its own. */
function breakName(name: string, size: number) {
  const lines = ['']
  for (const part of name.split(/(?<=-)/)) {
    if (lines.at(-1) && measure(lines.at(-1) + part, size) > NAME_WIDTH) lines.push('')
    for (const char of part) {
      if (measure(lines.at(-1) + char, size) > NAME_WIDTH) lines.push('')
      lines[lines.length - 1] += char
    }
  }
  return lines
}

/** The largest size a name fits at, and its lines at that size. */
export function fitName(name: string): { size: number; lines: string[] } {
  // Splitting a word is the last resort, so prefer a smaller size that keeps every part whole.
  const longest = name.split(/(?<=-)/).sort((a, b) => measure(b, 1) - measure(a, 1))[0]
  for (const { size, lines: max } of NAME_SIZES) {
    if (measure(longest, size) > NAME_WIDTH) continue
    const lines = breakName(name, size)
    if (lines.length <= max) return { size, lines }
  }
  const { size, lines: max } = NAME_SIZES[NAME_SIZES.length - 1]
  const lines = breakName(name, size)
  return lines.length <= max
    ? { size, lines }
    : { size, lines: [...lines.slice(0, max - 1), `${lines[max - 1].slice(0, -1)}…`] }
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' }

/** Links and images as their text, without tags, emphasis marks or escapes. */
const plain = (markdown: string) =>
  markdown
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/(^|[\s(])[*_](?=\S)/g, '$1')
    .replace(/(?<=\S)[*_](?=[\s.,;:)!?]|$)/g, '')
    .replace(/\\([!-/:-@[-`{-~])/g, '$1')
    .replace(/&(amp|lt|gt|quot|nbsp);/g, (_, name: string) => ENTITIES[name])

const unlink = (markdown: string) => markdown.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')

/** Code longer than this is split at its spaces, so it can wrap. */
const LONG_CODE = 26

function toWords(markdown: string): Word[] {
  const words: Word[] = []
  let bold = false
  for (const part of unlink(markdown).split(/(`[^`]+`|\*\*)/)) {
    if (part === '**') {
      bold = !bold
      continue
    }
    const code = /^`[^`]+`$/.test(part)
    const text = code ? part.slice(1, -1) : plain(part)
    if (code && text.length <= LONG_CODE) {
      words.push({ text, code })
      continue
    }
    for (const piece of text.split(/(\s+)/)) {
      if (!piece) continue
      if (piece.trim()) words.push({ text: piece, ...(code && { code }), ...(bold && { bold }) })
      else if (words.length > 0) words[words.length - 1].space = true
    }
  }
  return words
}

/** Enough to run past the bottom of the card, however short the lines are. */
const EXCERPT_LENGTH = 700

/**
 * The opening of a skill's file, as the few kinds of block the card can draw. Code blocks, tables
 * and HTML are left out: they don't fit the width.
 */
export function skillExcerpt(markdown: string): Block[] {
  const blocks: Block[] = []
  let length = 0
  let fence: string | null = null
  let comment = false
  let open: { type: 'text' | 'item'; marker?: string; text: string } | null = null

  const close = () => {
    const text = open && drawable(open.text)
    if (open && text) {
      const words = toWords(text)
      if (words.length > 0)
        blocks.push(
          open.type === 'item'
            ? { type: 'item', ...(open.marker && { marker: open.marker }), words }
            : { type: 'text', words },
        )
      length += text.length
    }
    open = null
  }

  for (const source of markdown.split(/\r?\n/)) {
    if (length > EXCERPT_LENGTH) break
    // Quotes read as plain text, without the `[!NOTE]` GitHub starts some of them with.
    const line: string = fence ? source : source.replace(/^\s*(?:>\s?)+(?:\[!\w+\]\s*)?/, '')
    if (comment) {
      comment = !line.includes('-->')
      continue
    }
    const marks: string | undefined = /^\s*(`{3,}|~{3,})/.exec(line)?.[1]
    if (marks) {
      close()
      if (!fence) fence = marks
      else if (marks[0] === fence[0] && marks.length >= fence.length) fence = null
      continue
    }
    if (fence) continue
    if (/^\s*<!--/.test(line)) {
      close()
      comment = !line.includes('-->')
      continue
    }
    if (!line.trim() || /^\s*(\||<\/?[a-z]|([-*_]\s*){3,}$)/i.test(line)) {
      close()
      continue
    }
    const heading = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*$/.exec(line)
    if (heading) {
      close()
      const text = drawable(plain(unlink(heading[2]).replace(/`|\*\*/g, '')))
      if (text) blocks.push({ type: 'heading', level: heading[1].length, text })
      length += text.length
      continue
    }
    const item = /^\s*(?:[-*+]|(\d+)[.)])\s+(?:\[[ x]\]\s+)?(.+)$/i.exec(line)
    if (item) {
      close()
      open = { type: 'item', marker: item[1] && `${item[1]}.`, text: item[2] }
      continue
    }
    if (open) open.text += ` ${line.trim()}`
    else open = { type: 'text', text: line.trim() }
  }
  close()
  return blocks
}

/** Whether most of a text's letters are in a script the fonts have. */
function isReadable(text: string) {
  const letters = text.match(/\p{L}/gu) ?? []
  return letters.filter(isDrawable).length > letters.length * 0.7
}

/**
 * What the card shows in its frame: the opening of the file, or the skill's description when the
 * file couldn't be loaded. Either is passed over when it's in a script the fonts lack, since only
 * scraps of code would be left of it.
 */
export function cardExcerpt(markdown: string | undefined, description: string): Block[] {
  for (const text of [markdown, description]) {
    const blocks = text && isReadable(text) ? skillExcerpt(text) : []
    if (blocks.length > 0) return blocks
  }
  return skillExcerpt('# Read the full skill on Deft')
}
