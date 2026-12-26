import { createServerFn } from '@tanstack/react-start'

import { loadBrandGuideCopy } from '#/lib/brand-guide-source.server.ts'

/** Fetch a brand's guide and its takeaways on the server. */
export const fetchBrandGuide = createServerFn({ method: 'GET' })
  .validator((input: { slug: string }) => input)
  .handler(async ({ data }) => {
    const copy = await loadBrandGuideCopy(data.slug)
    if (!copy) throw new Error('Brand guide not found')
    return copy
  })
