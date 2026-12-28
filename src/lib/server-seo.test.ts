import { describe, expect, it } from 'vite-plus/test'

import { getCanonicalRedirect, withSecurityHeaders } from './server-seo.ts'

describe('getCanonicalRedirect', () => {
  it('redirects HTTP on production host to HTTPS with 301', () => {
    const res = getCanonicalRedirect(new Request('http://usedeft.dev/skills?q=motion'))
    expect(res?.status).toBe(301)
    expect(res?.headers.get('Location')).toBe('https://usedeft.dev/skills?q=motion')
  })

  it('redirects HTTP with trailing slash in a single 301 hop', () => {
    const res = getCanonicalRedirect(new Request('http://usedeft.dev/skills/?q=motion'))
    expect(res?.status).toBe(301)
    expect(res?.headers.get('Location')).toBe('https://usedeft.dev/skills?q=motion')
  })

  it('respects x-forwarded-proto: http on production host', () => {
    const req = new Request('https://usedeft.dev/topics', {
      headers: { 'x-forwarded-proto': 'http' },
    })
    const res = getCanonicalRedirect(req)
    expect(res?.status).toBe(301)
    expect(res?.headers.get('Location')).toBe('https://usedeft.dev/topics')
  })

  it('redirects trailing slashes on GET and HEAD with 301', () => {
    const getRes = getCanonicalRedirect(new Request('https://usedeft.dev/topics/motion/'))
    expect(getRes?.status).toBe(301)
    expect(getRes?.headers.get('Location')).toBe('https://usedeft.dev/topics/motion')

    const headRes = getCanonicalRedirect(
      new Request('https://usedeft.dev/design-md///', { method: 'HEAD' }),
    )
    expect(headRes?.status).toBe(301)
    expect(headRes?.headers.get('Location')).toBe('https://usedeft.dev/design-md')
  })

  it('leaves root path and POST requests with trailing slashes untouched', () => {
    expect(getCanonicalRedirect(new Request('https://usedeft.dev/'))).toBeNull()
    expect(
      getCanonicalRedirect(new Request('https://usedeft.dev/api/chat/', { method: 'POST' })),
    ).toBeNull()
  })

  it('does not force HTTPS on localhost', () => {
    expect(getCanonicalRedirect(new Request('http://localhost:3000/skills'))).toBeNull()
    const trailing = getCanonicalRedirect(new Request('http://localhost:3000/skills/'))
    expect(trailing?.status).toBe(301)
    expect(trailing?.headers.get('Location')).toBe('http://localhost:3000/skills')
  })
})

describe('withSecurityHeaders', () => {
  it('adds security headers and HSTS only on production HTTPS', () => {
    const prodRes = withSecurityHeaders(
      new Response('ok'),
      new Request('https://usedeft.dev/skills'),
    )
    expect(prodRes.headers.get('X-Content-Type-Options')).toBe('nosniff')
    expect(prodRes.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin')
    expect(prodRes.headers.get('Strict-Transport-Security')).toBe(
      'max-age=31536000; includeSubDomains',
    )

    const prodHttpRes = withSecurityHeaders(
      new Response('ok'),
      new Request('http://usedeft.dev/skills'),
    )
    expect(prodHttpRes.headers.get('Strict-Transport-Security')).toBeNull()

    const localRes = withSecurityHeaders(
      new Response('ok'),
      new Request('http://localhost:3000/skills'),
    )
    expect(localRes.headers.get('X-Content-Type-Options')).toBe('nosniff')
    expect(localRes.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin')
    expect(localRes.headers.get('Strict-Transport-Security')).toBeNull()
  })

  it('does not overwrite existing header values', () => {
    const res = withSecurityHeaders(
      new Response('ok', { headers: { 'Referrer-Policy': 'no-referrer' } }),
      new Request('https://usedeft.dev/'),
    )
    expect(res.headers.get('Referrer-Policy')).toBe('no-referrer')
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff')
  })
})
