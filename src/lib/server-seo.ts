export const PRODUCTION_HOST = 'usedeft.dev'

/**
 * Redirects plain HTTP requests on the production host to HTTPS and removes trailing slashes on
 * GET/HEAD requests in a single 301 hop.
 */
export function getCanonicalRedirect(request: Request): Response | null {
  const url = new URL(request.url)
  const proto = (
    request.headers.get('x-forwarded-proto') ?? url.protocol.replace(':', '')
  ).toLowerCase()
  const hasTrailingSlash = url.pathname.length > 1 && url.pathname.endsWith('/')
  const normalizedPath = hasTrailingSlash ? url.pathname.replace(/\/+$/, '') || '/' : url.pathname

  if (url.hostname === PRODUCTION_HOST && proto === 'http') {
    return Response.redirect(`https://${url.host}${normalizedPath}${url.search}`, 301)
  }

  if ((request.method === 'GET' || request.method === 'HEAD') && hasTrailingSlash) {
    url.pathname = normalizedPath
    return Response.redirect(url.toString(), 301)
  }

  return null
}

/** Adds baseline security headers (and HSTS on production HTTPS responses). */
export function withSecurityHeaders(response: Response, request: Request): Response {
  if (response.status === 101) return response

  const headers = new Headers(response.headers)
  if (!headers.has('X-Content-Type-Options')) {
    headers.set('X-Content-Type-Options', 'nosniff')
  }
  if (!headers.has('Referrer-Policy')) {
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  }

  const url = new URL(request.url)
  const proto = (
    request.headers.get('x-forwarded-proto') ?? url.protocol.replace(':', '')
  ).toLowerCase()
  if (url.hostname === PRODUCTION_HOST && proto === 'https') {
    headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}
