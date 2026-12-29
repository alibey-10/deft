const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})

function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type: string, data: Uint8Array) {
  const out = new Uint8Array(12 + data.length)
  const view = new DataView(out.buffer)
  view.setUint32(0, data.length)
  out.set(new TextEncoder().encode(type), 4)
  out.set(data, 8)
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)))
  return out
}

/**
 * Encodes opaque RGBA pixels as a PNG. The renderer's own encoder filters every row, which hides
 * that the paper texture repeats. Left alone, the repeats compress away: the file is less than half
 * the size, and stays under what chat apps accept for a preview.
 */
export async function encodePng(rgba: Uint8Array, width: number, height: number) {
  const stride = 1 + width * 3
  const rows = new Uint8Array(stride * height)
  for (let y = 0; y < height; y++) {
    // The first byte of a row is its filter: 0, none.
    let to = y * stride + 1
    let from = y * width * 4
    for (let x = 0; x < width; x++, from += 4) {
      rows[to++] = rgba[from]
      rows[to++] = rgba[from + 1]
      rows[to++] = rgba[from + 2]
    }
  }

  const header = new Uint8Array(13)
  const view = new DataView(header.buffer)
  view.setUint32(0, width)
  view.setUint32(4, height)
  // 8 bits a channel, RGB, then the only compression, filter and interlace methods in use.
  header.set([8, 2, 0, 0, 0], 8)

  const stream = new Blob([rows]).stream().pipeThrough(new CompressionStream('deflate'))
  const data = new Uint8Array(await new Response(stream).arrayBuffer())
  return new Blob(
    [
      new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk('IHDR', header),
      chunk('IDAT', data),
      chunk('IEND', new Uint8Array()),
    ],
    { type: 'image/png' },
  )
}
