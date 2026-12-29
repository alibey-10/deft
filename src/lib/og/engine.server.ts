import { initWasm } from '@resvg/resvg-wasm'
import resvgWasm from '@resvg/resvg-wasm/index_bg.wasm'
import layoutWasm from 'satori/layout.wasm'
import { init as initLayout, type Font } from 'satori/standalone'

import mono400 from '#/assets/og/fragment-mono-400.ttf?inline'
import sans400 from '#/assets/og/hanken-grotesk-400.ttf?inline'
import sans500 from '#/assets/og/hanken-grotesk-500.ttf?inline'
import sans600 from '#/assets/og/hanken-grotesk-600.ttf?inline'

const decode = (dataUrl: string) =>
  Uint8Array.from(atob(dataUrl.slice(dataUrl.indexOf(',') + 1)), (c) => c.charCodeAt(0)).buffer

let engine: Promise<Font[]> | undefined

/**
 * Starts the layout and drawing engines and unpacks the fonts, once per Worker instance. In a file
 * of its own so that hot reloading a card doesn't run it again: the drawing engine throws when
 * started twice.
 */
export function loadEngine() {
  engine ??= Promise.all([initLayout(layoutWasm), initWasm(resvgWasm)]).then(() => [
    { name: 'Hanken Grotesk', weight: 400, data: decode(sans400) },
    { name: 'Hanken Grotesk', weight: 500, data: decode(sans500) },
    { name: 'Hanken Grotesk', weight: 600, data: decode(sans600) },
    { name: 'Fragment Mono', weight: 400, data: decode(mono400) },
  ])
  return engine
}
