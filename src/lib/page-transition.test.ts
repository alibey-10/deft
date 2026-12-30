import { describe, expect, it } from 'vite-plus/test'

import {
  HEADER_ROUTES,
  headerRouteIndex,
  levelOf,
  normalizePathname,
  resolveTransitionTypes,
} from './page-transition.ts'

describe('normalizePathname', () => {
  it('lowercases pathnames and strips a trailing slash except for root', () => {
    expect(normalizePathname('/')).toBe('/')
    expect(normalizePathname('/Skills/')).toBe('/skills')
    expect(normalizePathname('/DOCS/MCP/')).toBe('/docs/mcp')
    expect(normalizePathname('/design-md')).toBe('/design-md')
  })
})

describe('headerRouteIndex', () => {
  it('returns the left-to-right index for every header route', () => {
    expect(HEADER_ROUTES).toEqual(['/', '/skills', '/design-md', '/docs/mcp', '/ask'])
    for (const [index, route] of HEADER_ROUTES.entries()) {
      expect(headerRouteIndex(route)).toBe(index)
    }
    expect(headerRouteIndex('/Skills/')).toBe(1)
    expect(headerRouteIndex('/DOCS/MCP/')).toBe(3)
    expect(headerRouteIndex('/topics')).toBe(-1)
    expect(headerRouteIndex('/skills/emilkowalski/motion')).toBe(-1)
  })
})

describe('resolveTransitionTypes', () => {
  it('uses header-forward moving right and header-back moving left regardless of history direction', () => {
    for (const [fromIndex, from] of HEADER_ROUTES.entries()) {
      for (const [toIndex, to] of HEADER_ROUTES.entries()) {
        if (fromIndex === toIndex) continue
        const expected =
          toIndex > fromIndex ? ['header', 'header-forward'] : ['header', 'header-back']
        expect(resolveTransitionTypes(from, to, false), `${from} -> ${to} (fwd)`).toEqual(expected)
        expect(resolveTransitionTypes(from, to, true), `${from} -> ${to} (back)`).toEqual(expected)
      }
    }
  })

  it('matches header routes case-insensitively and with trailing slashes', () => {
    expect(resolveTransitionTypes('/Skills/', '/DOCS/MCP/', false)).toEqual([
      'header',
      'header-forward',
    ])
    expect(resolveTransitionTypes('/DOCS/MCP/', '/design-md/', false)).toEqual([
      'header',
      'header-back',
    ])
  })

  it('classifies /docs/mcp at level 0 alongside other top-level sections', () => {
    expect(levelOf('/docs/mcp')).toBe(0)
    expect(resolveTransitionTypes('/docs/mcp', '/topics', false)).toEqual(['lateral'])
    expect(resolveTransitionTypes('/authors', '/docs/mcp', true)).toEqual(['lateral'])
    expect(resolveTransitionTypes('/docs/mcp', '/topics/motion', false)).toEqual(['forward'])
    expect(resolveTransitionTypes('/topics/motion', '/docs/mcp', true)).toEqual(['back'])
    expect(resolveTransitionTypes('/docs/mcp', '/design-md/vercel', false)).toEqual(['forward'])
    expect(resolveTransitionTypes('/design-md/vercel', '/docs/mcp', true)).toEqual(['back'])
    expect(resolveTransitionTypes('/docs/mcp', '/skills/foo/bar', false)).toEqual(['forward'])
    expect(resolveTransitionTypes('/skills/foo/bar', '/docs/mcp', true)).toEqual(['back'])
  })

  it('keeps non-header lateral transitions lateral', () => {
    expect(resolveTransitionTypes('/topics/motion', '/topics/color', false)).toEqual(['lateral'])
    expect(resolveTransitionTypes('/authors/a', '/authors/b', true)).toEqual(['lateral'])
    expect(resolveTransitionTypes('/skills', '/topics', false)).toEqual(['lateral'])
  })

  it('keeps hierarchical transitions forward or back', () => {
    expect(resolveTransitionTypes('/skills', '/skills/foo/bar', false)).toEqual(['forward'])
    expect(resolveTransitionTypes('/skills/foo/bar', '/skills', true)).toEqual(['back'])
    expect(resolveTransitionTypes('/design-md', '/design-md/vercel', false)).toEqual(['forward'])
    expect(resolveTransitionTypes('/design-md/vercel', '/design-md', true)).toEqual(['back'])
  })
})
