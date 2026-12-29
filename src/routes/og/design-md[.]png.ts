import { createFileRoute } from '@tanstack/react-router'

import { cardResponse } from '#/lib/og/card-response.ts'

/** The link preview image of the list of DESIGN.md files. */
export const Route = createFileRoute('/og/design-md.png')({
  server: {
    handlers: {
      GET: ({ request }) =>
        cardResponse(request, '/og/design-md.png', async () => {
          // Loaded here because the fonts and drawing engine would slow down every page's cold start.
          const { renderGuideListCard } = await import('#/lib/og/guide-card.server.ts')
          return renderGuideListCard()
        }),
    },
  },
})
