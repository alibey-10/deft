import { inflateSync } from 'node:zlib'

import { describe, expect, it } from 'vite-plus/test'

import { encodePng } from './png.ts'

describe('encodePng', () => {
  it('writes the pixels losslessly, without their alpha', async () => {
    const pixels = new Uint8Array([1, 2, 3, 255, 4, 5, 6, 255, 7, 8, 9, 255, 10, 11, 12, 255])
    const png = Buffer.from(await (await encodePng(pixels, 2, 2)).arrayBuffer())

    expect(png.subarray(1, 4).toString()).toBe('PNG')
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([2, 2])
    const length = png.readUInt32BE(33)
    expect(png.subarray(37, 41).toString()).toBe('IDAT')
    expect([...inflateSync(png.subarray(41, 41 + length))]).toEqual([
      0, 1, 2, 3, 4, 5, 6, 0, 7, 8, 9, 10, 11, 12,
    ])
    // The checksum of an empty IEND chunk is the same in every PNG.
    expect(png.subarray(-4).toString('hex')).toBe('ae426082')
  })
})
