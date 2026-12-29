import { Resvg } from '@resvg/resvg-wasm'
import type { ReactNode } from 'react'
import satori from 'satori/standalone'

import { CARD } from '#/lib/og/card-parts.tsx'
import { loadEngine } from '#/lib/og/engine.server.ts'
import { encodePng } from '#/lib/og/png.ts'

/**
 * A drawn card. `complete` is false when something couldn't be loaded and the card made do without
 * it, so a better one may be possible soon.
 */
export type DrawnCard = { png: Blob; complete: boolean }

const IMAGE_TIMEOUT_MS = 3000

/** An image's type from its first bytes, if it is one the renderer can draw. */
function imageType(bytes: Uint8Array) {
  if (bytes[0] === 0x89 && bytes[1] === 0x50) return 'image/png'
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return 'image/jpeg'
  if (bytes[0] === 0x47 && bytes[1] === 0x49) return 'image/gif'
}

/** An avatar or logo as a data URL. A card does without one rather than fail. */
export async function loadImage(imageUrl: string) {
  try {
    const url = new URL(imageUrl)
    // GitHub's avatars come in any size. Other sites ignore this.
    url.searchParams.set('size', '120')
    const response = await fetch(url, { signal: AbortSignal.timeout(IMAGE_TIMEOUT_MS) })
    if (!response.ok) return
    const bytes = new Uint8Array(await response.arrayBuffer())
    const type = imageType(bytes)
    if (!type) return
    let binary = ''
    for (const byte of bytes) binary += String.fromCharCode(byte)
    return `data:${type};base64,${btoa(binary)}`
  } catch {
    return
  }
}

/** Draws a card as a PNG. */
export async function drawPng(card: ReactNode) {
  const svg = await satori(card, { ...CARD, fonts: await loadEngine() })
  const resvg = new Resvg(svg, { font: { loadSystemFonts: false } })
  const image = resvg.render()
  try {
    return await encodePng(image.pixels, image.width, image.height)
  } finally {
    // Their memory belongs to the drawing engine, where garbage collection can't reach it.
    image.free()
    resvg.free()
  }
}
