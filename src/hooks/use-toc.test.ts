import { describe, expect, it } from 'vite-plus/test'

import { positionAt, scrollAt, stopsFor } from './use-toc.ts'

describe('stopsFor', () => {
  it('stops each reachable heading on the reading line', () => {
    expect(stopsFor([628, 1128, 2128], 3000, 5000)).toEqual({
      starts: [500, 1000, 2000],
      end: 2872,
    })
  })

  it('leaves headings that sit close together where they are', () => {
    expect(stopsFor([628, 658, 2128], 3000, 5000).starts).toEqual([500, 530, 2000])
  })

  it('gives every heading a stop when the page runs out before it', () => {
    const { starts, end } = stopsFor([628, 1928, 2028, 2128], 2300, 1500)
    expect(starts).toEqual([500, 1308, 1372, 1436])
    expect(end).toBe(1500)
  })

  it('shares out a page that hardly scrolls', () => {
    const { starts } = stopsFor([400, 500, 600, 700], 900, 100)
    expect(starts).toEqual([0, 25, 50, 75])
  })
})

describe('positionAt and scrollAt', () => {
  const pages = [
    stopsFor([628, 658, 1128, 2128], 3000, 5000),
    stopsFor([628, 1928, 2028, 2128], 2300, 1500),
    stopsFor([400, 500, 600, 700], 900, 100),
  ]

  it('go to the section that was asked for', () => {
    for (const stops of pages)
      for (const i of stops.starts.keys())
        expect(Math.floor(positionAt(scrollAt(i, stops), stops))).toBe(i)
  })

  it('stay on the first section above it, and on the last below it', () => {
    for (const stops of pages) {
      expect(positionAt(-50, stops)).toBe(0)
      expect(Math.floor(positionAt(9999, stops))).toBe(stops.starts.length - 1)
    }
  })
})
