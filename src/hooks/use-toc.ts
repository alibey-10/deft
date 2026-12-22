import { useCallback, useEffect, useMemo, useState } from 'react'
import { useMotionValue, useMotionValueEvent, type MotionValue } from 'motion/react'

import type { TocEntry } from '#/lib/skill-content.ts'

/** Where the "reading line" sits below the viewport top: under the 56px header and its blur. */
export const READ_OFFSET = 128

/** Shared ease-out curve for TOC transitions. */
export const TOC_EASE = [0.22, 1, 0.36, 1] as const

export type TocSection = TocEntry & {
  index: number
  /** Document y of the heading. */
  top: number
  /** Document y where the next section starts (or the article ends). */
  bottom: number
}

export type TocController = {
  sections: TocSection[]
  minDepth: number
  /** Fractional section index: 3.4 means 40% through the fourth section. */
  position: MotionValue<number>
  /** Index of the current section. */
  active: number
  scrollToIndex: (index: number, instant?: boolean) => void
  /** Scrolls so the reading line lands on a document y. */
  scrollToReadY: (y: number, instant?: boolean) => void
}

type Geometry = { sections: TocSection[]; viewport: number }

const EMPTY: Geometry = { sections: [], viewport: 800 }

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

function measure(entries: TocEntry[]): Geometry {
  const headings = entries.map((entry) => document.getElementById(entry.id))
  const first = headings.find((el): el is HTMLElement => el !== null)
  if (!first) return EMPTY
  const article = first.closest('article') ?? document.body
  const y = window.scrollY
  const docEnd = article.getBoundingClientRect().bottom + y
  const tops = headings.map((el) => (el ? el.getBoundingClientRect().top + y : null))
  // Fill gaps for missing headings so geometry stays monotonic.
  let last = tops.find((t) => t !== null) ?? 0
  const filled = tops.map((t) => (t === null ? last : (last = t)))
  const sections = entries.map((entry, index) => ({
    ...entry,
    index,
    top: filled[index],
    bottom: index + 1 < filled.length ? filled[index + 1] : docEnd,
  }))
  return { sections, viewport: window.innerHeight }
}

/** The reading line in document coordinates for a given scroll position. */
function readLineFor(scrollY: number, viewport: number) {
  const max = Math.max(1, document.documentElement.scrollHeight - viewport)
  // Over the last screenful, slide the line from the top band to the viewport bottom so the
  // final sections can still become current and reach 100%.
  const tail = clamp((scrollY - (max - viewport * 0.6)) / (viewport * 0.6), 0, 1)
  return scrollY + READ_OFFSET + tail * (viewport - READ_OFFSET - 8)
}

function positionFor(readY: number, sections: TocSection[]) {
  if (sections.length === 0) return 0
  if (readY < sections[0].top) return 0
  for (let i = sections.length - 1; i >= 0; i--) {
    const s = sections[i]
    if (readY >= s.top) return i + clamp((readY - s.top) / Math.max(1, s.bottom - s.top), 0, 0.999)
  }
  return 0
}

/**
 * Measures each section's span in the document and publishes the reading position as a motion
 * value, so the table of contents can animate per frame without re-rendering React on scroll.
 */
export function useToc(entries: TocEntry[]): TocController {
  const [geometry, setGeometry] = useState<Geometry>(EMPTY)
  const [active, setActive] = useState(0)
  const position = useMotionValue(0)

  const key = entries.map((e) => e.id).join('|')

  useEffect(() => {
    let frame = 0
    const remeasure = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setGeometry(measure(entries)))
    }
    remeasure()
    const first = entries.map((e) => document.getElementById(e.id)).find(Boolean)
    const article = first?.closest('article') ?? document.body
    const observer = new ResizeObserver(remeasure)
    observer.observe(article)
    window.addEventListener('resize', remeasure)
    void document.fonts?.ready.then(remeasure)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', remeasure)
    }
  }, [key])

  useEffect(() => {
    const update = () => {
      const line = readLineFor(window.scrollY, geometry.viewport)
      position.set(positionFor(line, geometry.sections))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [geometry, position])

  useMotionValueEvent(position, 'change', (value) => {
    const next = Math.floor(value)
    setActive((current) => (current === next ? current : next))
  })

  const scrollToReadY = useCallback((y: number, instant = false) => {
    // Invert the reading-line mapping ignoring the tail; good enough for scrubbing.
    window.scrollTo({ top: Math.max(0, y - READ_OFFSET), behavior: instant ? 'instant' : 'smooth' })
  }, [])

  const scrollToIndex = useCallback(
    (index: number, instant = false) => {
      const section = geometry.sections[clamp(index, 0, geometry.sections.length - 1)]
      if (!section) return
      history.replaceState(null, '', `#${section.id}`)
      scrollToReadY(section.top + 2, instant)
    },
    [geometry.sections, scrollToReadY],
  )

  const minDepth = useMemo(
    () => (entries.length ? Math.min(...entries.map((e) => e.depth)) : 2),
    [entries],
  )

  return {
    sections: geometry.sections,
    minDepth,
    position,
    active,
    scrollToIndex,
    scrollToReadY,
  }
}
