import { createFileRoute } from '@tanstack/react-router'

import { api } from '../../../../convex/_generated/api'
import { buildDirectory } from '#/lib/directory.ts'
import { getConvex } from '#/lib/skill-source.server.ts'

const DAY_S = 24 * 60 * 60
const RETRY_S = 5 * 60

/** Cloudflare's cache for this location, which the DOM types don't know about. */
const edgeCache = () => (caches as unknown as { default: Cache }).default

/**
 * A skill's link preview image, drawn when an app asks for it and never stored: Cloudflare keeps a
 * copy for a day, so a shared link doesn't draw it again for every reader.
 */
export const Route = createFileRoute('/og/skills/$')({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const pathSlug = /^(.+)\.png$/.exec(params._splat ?? '')?.[1].toLowerCase()
        if (!pathSlug) return new Response('Not found', { status: 404 })

        // Without the query string, so adding one can't force a new drawing.
        const key = new URL(`/og/skills/${pathSlug}.png`, request.url).toString()
        const cached = await edgeCache().match(key)
        if (cached) return cached

        try {
          const directory = buildDirectory(await getConvex().query(api.directory.get, {}))
          const skill = directory.getSkill(pathSlug)
          if (!skill) return new Response('Not found', { status: 404 })

          // Loaded here because the fonts and drawing engine would slow down every page's cold start.
          const { renderSkillCard } = await import('#/lib/og/skill-card.server.ts')
          const { png, complete } = await renderSkillCard(
            skill,
            directory.getAuthor(skill.sourceKey),
          )
          const response = new Response(png, {
            headers: {
              'Content-Type': 'image/png',
              'Cache-Control': `public, max-age=${complete ? DAY_S : RETRY_S}`,
            },
          })
          await edgeCache().put(key, response.clone())
          return response
        } catch (error) {
          // A shared link should always have an image, so fall back to the site's own.
          console.error('Could not draw skill card', pathSlug, error)
          return new Response(null, {
            status: 302,
            headers: { Location: '/og.png', 'Cache-Control': 'no-store' },
          })
        }
      },
    },
  },
})
