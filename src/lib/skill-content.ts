import type { ReactNode } from 'react'
import { isValidElement } from 'react'

export type TocEntry = { id: string; text: string; depth: number }

export type ParsedSkill = {
  /** Scalar frontmatter fields, e.g. name, description, license. */
  frontmatter: Record<string, string>
  body: string
  toc: TocEntry[]
}

/** GitHub-style heading slug. Must match for TOC entries and rendered headings. */
export function slugify(text: string) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-')
}

/** Plain text of rendered React children, used to derive heading ids. */
export function nodeText(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(nodeText).join('')
  if (isValidElement<{ children?: ReactNode }>(node)) return nodeText(node.props.children)
  return ''
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' }

/** Strip inline markdown so heading text matches what the renderer outputs. */
function inlineText(markdown: string) {
  return (
    markdown
      .replace(/\s+#+\s*$/, '')
      // Every second part is what a code span holds, which is shown exactly as written.
      .split(/(?<!`)(?:`([^`]+)`|``(.+?)``)(?!`)/)
      .map((part, i) => {
        if (part === undefined) return ''
        if (i % 3 !== 0) return part
        return part
          .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
          .replace(/<\/?[a-z][^>]*>/gi, '')
          .replace(/(?<!\\)(\*\*|\*|~~)/g, '')
          .replace(/(?<![\p{L}\p{N}\\])__?(?=\S)|(?<=[^\s\\])__?(?![\p{L}\p{N}])/gu, '')
          .replace(/\\([!-/:-@[-`{-~])/g, '$1')
          .replace(/&(amp|lt|gt|quot|nbsp);/g, (_, name: string) => ENTITIES[name])
      })
      .join('')
      // Last, because a link's text can hold a code span.
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .trim()
  )
}

/** Separates the YAML between the opening `---` lines from the Markdown under it. */
function splitFrontmatter(source: string): { yaml: string; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source)
  return match
    ? { yaml: match[1], body: source.slice(match[0].length) }
    : { yaml: '', body: source }
}

function parseFrontmatter(source: string) {
  const { yaml, body } = splitFrontmatter(source)

  const frontmatter: Record<string, string> = {}
  let currentKey: string | null = null
  for (const line of yaml.split(/\r?\n/)) {
    const pair = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line)
    if (pair) {
      currentKey = pair[1]
      const value = pair[2].replace(/^[>|][-+]?$/, '').replace(/^(['"])(.*)\1$/, '$2')
      frontmatter[currentKey] = value
    } else if (currentKey && /^\s+\S/.test(line)) {
      // Folded/indented continuation of the previous value.
      frontmatter[currentKey] = `${frontmatter[currentKey]} ${line.trim()}`.trim()
    } else {
      currentKey = null
    }
  }
  return { frontmatter, body }
}

/** The headings of a Markdown file, each with the line it's on, counted from 1. */
function scanHeadings(body: string): (TocEntry & { line: number })[] {
  const headings: (TocEntry & { line: number })[] = []
  const used = new Map<string, number>()
  let fence: string | null = null
  let comment = false
  for (const [index, line] of body.split(/\r?\n/).entries()) {
    if (comment) {
      comment = !line.includes('-->')
      continue
    }
    const fenceMatch = /^\s{0,3}(`{3,}|~{3,})(.*)$/.exec(line)
    if (fenceMatch) {
      const [, marks, info] = fenceMatch
      if (!fence) fence = marks
      // Only a bare fence at least as long closes one, so a longer fence can hold shorter ones.
      else if (marks[0] === fence[0] && marks.length >= fence.length && !info.trim()) fence = null
      continue
    }
    if (fence) continue
    if (/^\s{0,3}<!--/.test(line)) {
      comment = !line.includes('-->')
      continue
    }
    const heading = /^\s{0,3}(#{2,4})\s+(.+)$/.exec(line)
    if (!heading) continue
    const text = inlineText(heading[2])
    if (!text) continue
    // A repeated heading gets `-1`, `-2` and so on, as on GitHub.
    const slug = slugify(text)
    let id = slug
    while (used.has(id)) {
      const repeats = (used.get(slug) ?? 0) + 1
      used.set(slug, repeats)
      id = `${slug}-${repeats}`
    }
    used.set(id, 0)
    headings.push({ id, text, depth: heading[1].length, line: index + 1 })
  }
  return headings
}

const extractToc = (body: string): TocEntry[] =>
  scanHeadings(body).map(({ id, text, depth }) => ({ id, text, depth }))

/** The id of each heading by the line it's on, so the page and its contents agree on them. */
export const headingIds = (body: string) =>
  new Map(scanHeadings(body).map(({ line, id }) => [line, id]))

export function parseSkill(source: string): ParsedSkill {
  const { frontmatter, body } = parseFrontmatter(source)
  return { frontmatter, body, toc: extractToc(body) }
}

/**
 * Some brands only offer Markdown made from their web page, which brings the site's header, footer
 * links and structured data along. Keeps the front matter and what the page itself says.
 */
export function trimWebPage(source: string): string {
  const { yaml, body } = splitFrontmatter(source)
  const content = body
    .slice(Math.max(0, body.search(/^# /m)))
    .replace(/^## Navigation\s*$[\s\S]*/m, '')
    .replace(/^```json\s*\{\s*"@context"[\s\S]*?^```\s*$/gm, '')
    .trim()
  return yaml ? `---\n${yaml}\n---\n\n${content}\n` : `${content}\n`
}

/** Like `parseSkill`, but keeps the front matter as written: a DESIGN.md nests its tokens in it. */
export function parseBrandGuide(source: string) {
  const { yaml, body } = splitFrontmatter(source)
  return { frontmatter: yaml, body, toc: extractToc(body) }
}

/** Puts a parsed guide back together, to copy or download. */
export const joinBrandGuide = ({ frontmatter, body }: { frontmatter: string; body: string }) =>
  frontmatter ? `---\n${frontmatter}\n---\n${body}` : body

/** Directory URL (with trailing slash) that relative paths in a file resolve against. */
export const dirOf = (url: string) => url.slice(0, url.lastIndexOf('/') + 1)
