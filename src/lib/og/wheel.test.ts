import { expect, test } from 'vite-plus/test'

import { wheelRow } from '#/lib/og/wheel.ts'

test('the front row faces the reader', () => {
  const front = wheelRow(0)
  expect(front?.y).toBeCloseTo(0)
  expect(front?.scaleX).toBe(1)
  expect(front?.scaleY).toBeCloseTo(1, 1)
  expect(front?.opacity).toBe(1)
})

test('rows get flatter, narrower and fainter as they turn away, the same both ways', () => {
  for (const place of [1, 2, 3, 4]) {
    const [nearer, row, above] = [wheelRow(place - 1)!, wheelRow(place)!, wheelRow(-place)!]
    expect(row.y).toBeGreaterThan(nearer.y)
    expect(row.scaleX).toBeLessThan(nearer.scaleX)
    expect(row.scaleY).toBeLessThan(nearer.scaleY)
    expect(row.opacity).toBeLessThan(nearer.opacity)
    expect(above.y).toBeCloseTo(-row.y)
  }
})

test('rows behind the wheel are gone', () => {
  expect(wheelRow(7)).toBeNull()
  expect(wheelRow(-7)).toBeNull()
})
