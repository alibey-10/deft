import { createFileRoute } from '@tanstack/react-router'

import { getBrandGuide } from '#/data/brand-guides.ts'
import { cardResponse, cardSlug } from '#/lib/og/card-response.ts'

/** The link preview image of a brand's DESIGN.md or brand guidelines. */
export const Route = createFileRoute('/og/design-md/$')({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const guide = getBrandGuide(cardSlug(params._splat) ?? '')
        if (!guide) return new Response('Not found', { status: 404 })

        return cardResponse(request, `/og/design-md/${guide.slug}.png`, async () => {
          // Loaded here because the fonts and drawing engine would slow down every page's cold start.
          const { renderGuideCard } = await import('#/lib/og/guide-card.server.ts')
          return renderGuideCard(guide)
        })
      },
    },
  },
})
