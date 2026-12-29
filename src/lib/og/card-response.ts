import type { DrawnCard } from '#/lib/og/draw.server.ts'

const DAY_S = 24 * 60 * 60
const RETRY_S = 5 * 60

/** Cloudflare's cache for this location, which the DOM types don't know about. */
const edgeCache = () => (caches as unknown as { default: Cache }).default

/** The slug in a card's file name, or nothing when it isn't a PNG's. */
export const cardSlug = (fileName = '') => /^(.+)\.png$/.exec(fileName)?.[1].toLowerCase()

/**
 * Answers with a link preview image. It is drawn when an app asks for it and never stored:
 * Cloudflare keeps a copy for a day, so a shared link doesn't draw it again for every reader.
 * `draw` returns null when there's no such page.
 */
export async function cardResponse(
  request: Request,
  path: string,
  draw: () => Promise<DrawnCard | null>,
) {
  // Without the query string, so adding one can't force a new drawing.
  const key = new URL(path, request.url).toString()
  const cached = await edgeCache().match(key)
  if (cached) return cached

  try {
    const card = await draw()
    if (!card) return new Response('Not found', { status: 404 })
    const response = new Response(card.png, {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': `public, max-age=${card.complete ? DAY_S : RETRY_S}`,
      },
    })
    await edgeCache().put(key, response.clone())
    return response
  } catch (error) {
    // A shared link should always have an image, so fall back to the site's own.
    console.error('Could not draw card', path, error)
    return new Response(null, {
      status: 302,
      headers: { Location: '/og.png', 'Cache-Control': 'no-store' },
    })
  }
}
