import {
  createServerEntry,
  createStartHandler,
  defaultStreamHandler,
} from '@tanstack/react-start/server'

import { getCanonicalRedirect, withSecurityHeaders } from '#/lib/server-seo.ts'

const startFetch = createStartHandler(defaultStreamHandler)

export default createServerEntry({
  async fetch(request, opts) {
    const redirectResponse = getCanonicalRedirect(request)
    if (redirectResponse) return withSecurityHeaders(redirectResponse, request)
    const response = await startFetch(request, opts)
    return withSecurityHeaders(response, request)
  },
})
