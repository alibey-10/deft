import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import {
  animate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react'

import { clamp, TOC_EASE, type TocController } from './use-toc.ts'

const WHEEL_PX_PER_ROW = 100 // one mouse-wheel notch turns one row

/** Past either end the list gives a little, then resists. */
const rubber = (raw: number, max: number) => {
  if (raw < 0) return -(1 - 1 / (1 - raw * 0.9)) * 0.6
  if (raw > max) return max + (1 - 1 / (1 + (raw - max) * 0.9)) * 0.6
  return raw
}

/**
 * Input and motion for a TOC you can grab and spin: `display` is the fractional row centred in
 * the band, following reading with a detent while letting the user drag, flick, wheel, tap or
 * key it to scrub the page.
 *
 * `indexAt` inverts the projection: a pointer's px offset from the list's centre, given the
 * current `display`, to the fractional row index under it.
 */
export function useTocSpin(
  toc: TocController,
  { rowHeight, indexAt }: { rowHeight: number; indexAt: (px: number, display: number) => number },
) {
  const reduce = useReducedMotion()
  const n = toc.sections.length
  const max = Math.max(0, n - 1)

  // Dwell on a section while you read it and turn over its last sixth, like a dial clicking to
  // the next detent.
  const detent = useTransform(toc.position, (p) => {
    const i = Math.floor(p)
    const t = clamp((p - i - 0.84) / 0.16, 0, 1)
    return i + t * t * (3 - 2 * t)
  })
  const follow = useSpring(detent, { stiffness: 170, damping: 26, mass: 0.7 })
  const display = useMotionValue(0)
  const held = useRef(false)
  const [spinning, setSpinning] = useState(false)
  const [nearest, setNearest] = useState(0)
  const [hover, setHover] = useState<number | null>(null)

  useMotionValueEvent(follow, 'change', (v) => {
    // Clamp: past 84% of the last section the detent would turn on to a row that doesn't exist.
    if (!held.current) display.set(clamp(reduce ? Math.round(v) : v, 0, max))
  })
  useMotionValueEvent(display, 'change', (v) => {
    const i = clamp(Math.round(v), 0, max)
    setNearest((c) => (c === i ? c : i))
  })

  /** Scrolls the page to a fractional section position, instantly, while spinning. */
  const scrubTo = (pos: number) => {
    const p = clamp(pos, 0, max)
    const i = Math.floor(p)
    const s = toc.sections[i]
    if (!s) return
    toc.scrollToReadY(s.top + (p - i) * (s.bottom - s.top) + 2, true)
  }

  const grab = () => {
    held.current = true
    setSpinning(true)
    setHover(null)
    display.stop()
  }
  const letGo = () => {
    held.current = false
    follow.jump(display.get())
    setSpinning(false)
  }

  /**
   * Settles on a row, carrying `velocity` (rows per second) into the spring. A thrown list
   * coasts on before landing; a wheel-notch spin lands exactly where the notches put it.
   */
  const settle = (velocity: number, thrown: boolean) => {
    const from = display.get()
    const coast = thrown && !reduce ? clamp(velocity * 0.14, -5, 5) : 0
    const target = clamp(Math.round(from + coast), 0, max)
    animate(display, target, {
      ...(reduce
        ? { duration: 0.12, ease: TOC_EASE }
        : { type: 'spring', stiffness: 210, damping: 30, velocity }),
      onUpdate: scrubTo,
      onComplete: () => {
        toc.scrollToIndex(target)
        letGo()
      },
    })
  }

  const rootRef = useRef<HTMLDivElement>(null)

  /** Which row is under a pointer. */
  const rowAt = (clientY: number) => {
    const rect = rootRef.current!.getBoundingClientRect()
    const offset = clientY - (rect.top + rect.height / 2)
    return clamp(Math.round(indexAt(offset, display.get())), 0, max)
  }

  // Pointer: 1:1 drag at the band, velocity from the last ~90ms, taps jump to the row.
  const drag = useRef<{
    y: number
    start: number
    moved: boolean
    samples: { t: number; v: number }[]
  } | null>(null)

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    // Touching a list that's still moving catches it.
    const catching = held.current
    if (catching) display.stop()
    drag.current = {
      y: event.clientY,
      start: display.get(),
      moved: catching,
      samples: [{ t: performance.now(), v: display.get() }],
    }
  }
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) {
      if (!held.current) setHover(rowAt(event.clientY))
      return
    }
    if (!d.moved) {
      if (Math.abs(event.clientY - d.y) < 3) return
      d.moved = true
      grab()
      // Re-anchor so the list doesn't jump by the dead-zone distance.
      d.y = event.clientY
      d.start = display.get()
    }
    const next = rubber(d.start - (event.clientY - d.y) / rowHeight, max)
    display.set(next)
    scrubTo(next)
    const now = performance.now()
    d.samples.push({ t: now, v: next })
    while (d.samples.length > 2 && now - d.samples[0].t > 90) d.samples.shift()
  }
  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (!d.moved) {
      toc.scrollToIndex(rowAt(event.clientY))
      return
    }
    const first = d.samples[0]
    const last = d.samples.at(-1)!
    const dt = (last.t - first.t) / 1000
    // A pause before letting go kills the throw.
    const stale = performance.now() - last.t > 60
    settle(dt > 0 && !stale ? (last.v - first.v) / dt : 0, true)
  }

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const jumps: Record<string, number> = {
      ArrowDown: 1,
      ArrowUp: -1,
      PageDown: 5,
      PageUp: -5,
      Home: -n,
      End: n,
    }
    const by = jumps[event.key]
    if (by === undefined) return
    event.preventDefault()
    toc.scrollToIndex(clamp(toc.active + by, 0, max))
  }

  // Wheel over the list turns it a row per notch. At either end it lets the page scroll on.
  const wheelIdle = useRef<ReturnType<typeof setTimeout>>(undefined)
  const wheelVelocity = useRef(0)
  const onWheel = useEffectEvent((event: WheelEvent) => {
    const dy = event.deltaMode === 1 ? event.deltaY * 33 : event.deltaY
    const at = display.get()
    if (!held.current && ((at <= 0 && dy < 0) || (at >= max && dy > 0))) return
    event.preventDefault()
    if (!held.current) grab()
    const next = clamp(at + dy / WHEEL_PX_PER_ROW, 0, max)
    wheelVelocity.current = (next - at) * 60
    display.set(next)
    scrubTo(next)
    clearTimeout(wheelIdle.current)
    wheelIdle.current = setTimeout(() => settle(clamp(wheelVelocity.current, -20, 20), false), 140)
  })
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const handler = (event: WheelEvent) => onWheel(event)
    el.addEventListener('wheel', handler, { passive: false })
    return () => {
      el.removeEventListener('wheel', handler)
      clearTimeout(wheelIdle.current)
    }
  }, [n])

  return {
    display,
    spinning,
    nearest,
    hover,
    /** Spread onto the interactive element. */
    bind: {
      ref: rootRef,
      onKeyDown,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onPointerLeave: () => setHover(null),
    },
  }
}
