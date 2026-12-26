/**
 * Reads a brand guide from the brand's own site. Shared by the site and by the Convex sync, whose
 * TypeScript setup doesn't take `.ts` or `#/` imports, so these have neither.
 */
import type { BrandGuide } from '../data/brand-guides'
import { trimWebPage } from './skill-content'

const TIMEOUT_MS = 8000

/** The URL that answers with the guide's Markdown. */
export const guideSourceUrl = ({ href, rawUrl }: BrandGuide) => rawUrl ?? href

/** Some sites answer with their web page now and then, even when asked for Markdown. */
const isHtml = (response: Response, text: string) =>
  response.headers.get('content-type')?.includes('text/html') ||
  /^\s*<(!doctype|html)\b/i.test(text)

async function fetchOnce(guide: BrandGuide): Promise<string> {
  const headers: Record<string, string> = { Accept: 'text/markdown, text/plain;q=0.9' }
  if (guide.serving === 'user-agent') headers['User-Agent'] = 'Mozilla/5.0'
  const response = await fetch(guideSourceUrl(guide), {
    headers,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`The brand’s site answered with ${response.status}.`)
  const text = await response.text()
  if (isHtml(response, text)) throw new Error('The brand’s site sent a web page, not the guide.')
  if (!text.trim()) throw new Error('The brand’s site sent an empty file.')
  return guide.serving === 'accept' ? trimWebPage(text) : text
}

/** The guide as published. Tries twice, then throws; anything but the guide counts as a failure. */
export const fetchGuideText = (guide: BrandGuide) => fetchOnce(guide).catch(() => fetchOnce(guide))
