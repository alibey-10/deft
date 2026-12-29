import { createFileRoute } from '@tanstack/react-router'

import { api } from '../../../../convex/_generated/api'
import { buildDirectory } from '#/lib/directory.ts'
import { cardResponse, cardSlug } from '#/lib/og/card-response.ts'
import { getConvex } from '#/lib/skill-source.server.ts'

/** A skill's link preview image. */
export const Route = createFileRoute('/og/skills/$')({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const pathSlug = cardSlug(params._splat)
        if (!pathSlug) return new Response('Not found', { status: 404 })

        return cardResponse(request, `/og/skills/${pathSlug}.png`, async () => {
          const directory = buildDirectory(await getConvex().query(api.directory.get, {}))
          const skill = directory.getSkill(pathSlug)
          if (!skill) return null

          // Loaded here because the fonts and drawing engine would slow down every page's cold start.
          const { renderSkillCard } = await import('#/lib/og/skill-card.server.ts')
          return renderSkillCard(skill, directory.getAuthor(skill.sourceKey))
        })
      },
    },
  },
})
