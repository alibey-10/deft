import { useCallback, useEffect, useState } from 'react'
import { useMotionValue, type MotionValue } from 'motion/react'

import type { TocEntry } from '#/lib/skill-content.ts'

/**
 * Where a heading sits below the viewport top once you've gone to it: under the 56px header and
 * its blur. The same as the headings' own `scroll-mt-32`.
 */
const READ_OFFSET = 128
/** The least scrolling, in px, given to each section that sits too low to reach that line. */
const MIN_TURN = 64

export type TocController = {
  /** Fractional section index: 3.4 means 40% through the fourth section. */
  position: MotionValue<number>
  /** False until the headings have been found and `position` is real. */
  measured: boolean
  /** The page scroll that puts the reader at a fractional section index. */
  scrollFor: (position: number) => number
}

/** The page scroll at which each section becomes the current one, and where the last one ends. */
export type TocStops = { starts: number[]; end: number }

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/**
 * Turns heading positions (document y) into stops. A heading becomes current as it reaches the
 * reading line. The last few may never get there, because the page runs out first, so they share
 * what's left of the scroll, and each still has a stop of its own to go to.
 */
export function stopsFor(tops: number[], articleEnd: number, maxScroll: number): TocStops {
  const turn = Math.min(MIN_TURN, maxScroll / Math.max(1, tops.length))
  const starts: number[] = []
  let limit = maxScroll - turn
  for (let i = tops.length - 1; i >= 0; i--) {
    const ideal = Math.floor(tops[i] - READ_OFFSET)
    starts[i] = Math.floor(Math.min(ideal, limit))
    limit = starts[i] - (ideal > limit ? turn : 1)
  }
  const last = starts.at(-1) ?? 0
  return { starts, end: Math.max(last + 1, Math.min(maxScroll, articleEnd - READ_OFFSET)) }
}

/** The fractional section index at a page scroll. */
export function positionAt(scroll: number, { starts, end }: TocStops) {
  // Browsers round scroll positions, so arriving a hair short of a stop still counts.
  const y = scroll + 1
  for (let i = starts.length - 1; i >= 0; i--) {
    if (y < starts[i]) continue
    const next = starts[i + 1] ?? end
    return i + clamp((y - starts[i]) / Math.max(1, next - starts[i]), 0, 0.999)
  }
  return 0
}

/** The inverse of `positionAt`. */
export function scrollAt(position: number, { starts, end }: TocStops) {
  const i = clamp(Math.floor(position), 0, starts.length - 1)
  const start = starts[i] ?? 0
  return Math.max(0, start + (position - i) * ((starts[i + 1] ?? end) - start))
}

function measure(entries: TocEntry[]): TocStops | null {
  const headings = entries.map((entry) => document.getElementById(entry.id))
  const first = headings.find((el) => el !== null)
  if (!first) return null
  const y = window.scrollY
  const article = first.closest('article') ?? document.body
  // A heading that isn't on the page shares the place of the one before it.
  let last = first.getBoundingClientRect().top + y
  const tops = headings.map((el) => (el ? (last = el.getBoundingClientRect().top + y) : last))
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight
  // Nothing scrolls, so there's no reading position to follow.
  if (maxScroll <= 0) return null
  return stopsFor(tops, article.getBoundingClientRect().bottom + y, maxScroll)
}

/**
 * Finds where each section sits in the page and publishes the reading position as a motion value,
 * so the table of contents can animate per frame without re-rendering React on scroll.
 */
export function useToc(entries: TocEntry[]): TocController {
  const [stops, setStops] = useState<TocStops | null>(null)
  const position = useMotionValue(0)

  useEffect(() => {
    let frame = 0
    const remeasure = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setStops(measure(entries)))
    }
    remeasure()
    // The body covers everything that can move a heading or change how far the page scrolls.
    const observer = new ResizeObserver(remeasure)
    observer.observe(document.body)
    window.addEventListener('resize', remeasure)
    void document.fonts?.ready.then(remeasure)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', remeasure)
    }
  }, [entries])

  useEffect(() => {
    if (!stops) return
    const update = () => position.set(positionAt(window.scrollY, stops))
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [stops, position])

  const scrollFor = useCallback(
    (at: number) => (stops ? scrollAt(at, stops) : window.scrollY),
    [stops],
  )

  return { position, measured: stops !== null, scrollFor }
}
