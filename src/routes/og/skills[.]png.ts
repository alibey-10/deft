import { createFileRoute } from '@tanstack/react-router'

import { api } from '../../../convex/_generated/api'
import { buildDirectory } from '#/lib/directory.ts'
import { cardResponse } from '#/lib/og/card-response.ts'
import { getConvex } from '#/lib/skill-source.server.ts'

/** The link preview image of the list of skills. */
export const Route = createFileRoute('/og/skills.png')({
  server: {
    handlers: {
      GET: ({ request }) =>
        cardResponse(request, '/og/skills.png', async () => {
          const directory = buildDirectory(await getConvex().query(api.directory.get, {}))
          // Loaded here because the fonts and drawing engine would slow down every page's cold start.
          const { renderSkillListCard } = await import('#/lib/og/skill-list-card.server.ts')
          return renderSkillListCard(directory)
        }),
    },
  },
})
