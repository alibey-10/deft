import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react'

import type { TocEntry } from '#/lib/skill-content.ts'

import { clamp, useToc } from './use-toc.ts'

const WHEEL_PX_PER_ROW = 100 // one mouse-wheel notch turns one row
/** How long scrolling has to pause, in ms, before it counts as over. */
const IDLE = 140

const FOLLOW = { type: 'spring', stiffness: 170, damping: 26, mass: 0.7 } as const
const PICK = { type: 'spring', stiffness: 260, damping: 32 } as const
const SETTLE = { type: 'spring', stiffness: 210, damping: 30 } as const

/** Past either end the list gives a little, then resists. */
const rubber = (raw: number, max: number) => {
  if (raw < 0) return -(1 - 1 / (1 - raw * 0.9)) * 0.6
  if (raw > max) return max + (1 - 1 / (1 + (raw - max) * 0.9)) * 0.6
  return raw
}

/**
 * Dwells on a section while you read it and turns over its last sixth, like a dial clicking to
 * the next detent.
 */
const detent = (position: number) => {
  const i = Math.floor(position)
  const t = clamp((position - i - 0.84) / 0.16, 0, 1)
  return i + t * t * (3 - 2 * t)
}

/** Puts the section in the URL. Goes around the router, which would treat it as a navigation. */
const setHash = (id: string) =>
  History.prototype.replaceState.call(window.history, window.history.state, '', `#${id}`)

/**
 * Input and motion for a TOC you can grab and spin: `display` is the fractional row centred in
 * the band. Exactly one thing moves it at a time:
 *
 * - `follow`: it tracks the reader, with a detent.
 * - `pick`: a row was tapped or keyed. The list goes straight there while the page catches up.
 * - `spin`: the list is dragged, thrown or wheeled, and the page is tied to it.
 *
 * `indexAt` inverts the projection: a pointer's px offset from the list's centre, given the
 * current `display`, to the fractional row index under it.
 */
export function useTocSpin(
  entries: TocEntry[],
  { rowHeight, indexAt }: { rowHeight: number; indexAt: (px: number, display: number) => number },
) {
  const toc = useToc(entries)
  const reduce = useReducedMotion()
  const max = Math.max(0, entries.length - 1)

  const rootRef = useRef<HTMLDivElement>(null)
  const display = useMotionValue(0)
  const mode = useRef<'follow' | 'pick' | 'spin'>('follow')
  const [spinning, setSpinning] = useState(false)
  const [nearest, setNearest] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const current = picked ?? nearest

  /** Which row is under a pointer. */
  const rowAt = (clientY: number) => {
    const rect = rootRef.current!.getBoundingClientRect()
    const offset = clientY - (rect.top + rect.height / 2)
    return clamp(Math.round(indexAt(offset, display.get())), 0, max)
  }

  // Rows move under a pointer that's holding still, so hover is worked out from both.
  const mouseY = useRef<number | null>(null)
  const updateHover = () =>
    setHover(mouseY.current === null || mode.current === 'spin' ? null : rowAt(mouseY.current))

  useMotionValueEvent(display, 'change', (v) => {
    setNearest(clamp(Math.round(v), 0, max))
    updateHover()
  })

  const followed = useRef(0)
  const follow = () => {
    const to = clamp(detent(toc.position.get()), 0, max)
    followed.current = to
    if (reduce) display.set(Math.round(to))
    else animate(display, to, FOLLOW)
  }
  const placed = useRef(false)
  useMotionValueEvent(toc.position, 'change', () => {
    if (!placed.current || mode.current !== 'follow') return
    if (clamp(detent(toc.position.get()), 0, max) !== followed.current) follow()
  })
  // The page may open partway down. The list starts there instead of spinning to it.
  const place = useEffectEvent(() => {
    display.jump(Math.round(clamp(detent(toc.position.get()), 0, max)))
  })
  useEffect(() => {
    if (!toc.measured || placed.current) return
    placed.current = true
    place()
  }, [toc.measured])

  /** The row being gone to in `pick`. */
  const goal = useRef(0)
  const idle = useRef<ReturnType<typeof setTimeout>>(undefined)

  /** Hands the list back to the reader's scrolling. */
  const release = () => {
    clearTimeout(idle.current)
    mode.current = 'follow'
    setSpinning(false)
    setPicked(null)
    updateHover()
    follow()
  }

  /** Goes to a row: the list right away, the page smoothly behind it. */
  const pick = (index: number, instant = false) => {
    if (!toc.measured) return
    mode.current = 'pick'
    goal.current = index
    setSpinning(false)
    setPicked(index)
    if (reduce) display.jump(index)
    else animate(display, index, PICK)
    window.scrollTo({
      top: toc.scrollFor(index),
      behavior: instant || reduce ? 'instant' : 'smooth',
    })
    arrive()
  }
  /** Counts the page as there once it has stopped moving. */
  const arrive = () => {
    clearTimeout(idle.current)
    idle.current = setTimeout(() => {
      setHash(entries[goal.current].id)
      release()
    }, IDLE)
  }
  const onPageScroll = useEffectEvent(() => {
    if (mode.current === 'pick') arrive()
  })
  /** The reader took over the page while it was on its way to a row. */
  const onPageInput = useEffectEvent(() => {
    if (mode.current === 'pick') release()
  })
  useEffect(() => {
    const scroll = () => onPageScroll()
    const input = () => onPageInput()
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('wheel', input, { passive: true })
    window.addEventListener('touchmove', input, { passive: true })
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('wheel', input)
      window.removeEventListener('touchmove', input)
      clearTimeout(idle.current)
      // A throw that's still going would keep scrolling whatever page comes next.
      display.stop()
    }
  }, [display])

  /**
   * How far the page was from the list when it was grabbed. The list dwells on a row while you
   * read all through its section, so the two rarely match. The first row of travel closes the
   * difference, and the page never jumps.
   */
  const grip = useRef({ at: 0, lead: 0 })
  const gripLeft = (at: number) => Math.max(0, 1 - Math.abs(at - grip.current.at))

  /** Whether a wheel is turning the list, and the row it has asked for so far. */
  const wheeling = useRef(false)
  const wheelAt = useRef(0)

  /** Scrolls the page to match a spinning list. */
  const scrubTo = (at: number) => {
    const p = clamp(at, 0, max)
    const top = toc.scrollFor(p) + grip.current.lead * gripLeft(p)
    window.scrollTo({ top, behavior: 'instant' })
  }

  const grab = () => {
    clearTimeout(idle.current)
    wheeling.current = false
    display.stop()
    const at = clamp(display.get(), 0, max)
    grip.current = { at, lead: window.scrollY - toc.scrollFor(at) }
    mode.current = 'spin'
    setSpinning(true)
    setPicked(null)
    setHover(null)
  }

  /** Lands the list on a row, carrying on at the speed it was let go (rows per second). */
  const settle = (target: number, velocity?: number) => {
    wheeling.current = false
    setSpinning(false)
    animate(display, target, {
      ...(reduce ? { duration: 0.12 } : { ...SETTLE, velocity }),
      onUpdate: scrubTo,
      onComplete: () => {
        // Let go on the row it was grabbed from: the page is back where it was, so leave it.
        if (gripLeft(target) > 0.95) release()
        else pick(target)
      },
    })
  }

  // Pointer: 1:1 drag at the band, velocity from the last ~90ms, taps jump to the row.
  const drag = useRef<{
    id: number
    y: number
    row: number
    start: number
    moved: boolean
    samples: { t: number; v: number }[]
  } | null>(null)

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || drag.current || !toc.measured) return
    event.currentTarget.setPointerCapture(event.pointerId)
    // Touching a list that's still turning catches it.
    const catching = mode.current === 'spin'
    if (catching) grab()
    drag.current = {
      id: event.pointerId,
      y: event.clientY,
      row: rowAt(event.clientY),
      start: display.get(),
      moved: catching,
      samples: [{ t: performance.now(), v: display.get() }],
    }
  }
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') mouseY.current = event.clientY
    const d = drag.current
    if (!d) {
      updateHover()
      return
    }
    if (event.pointerId !== d.id) return
    if (!d.moved) {
      // A fingertip rolls further than a mouse slips.
      if (Math.abs(event.clientY - d.y) < (event.pointerType === 'mouse' ? 3 : 8)) return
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
    if (event.pointerId !== d?.id) return
    drag.current = null
    const cancelled = event.type === 'pointercancel'
    if (!d.moved) {
      if (!cancelled) pick(d.row)
      return
    }
    const first = d.samples[0]
    const last = d.samples.at(-1)!
    const dt = (last.t - first.t) / 1000
    // A pause before letting go kills the throw.
    const thrown = !cancelled && !reduce && dt > 0 && performance.now() - last.t <= 60
    const velocity = thrown ? (last.v - first.v) / dt : 0
    // A thrown list coasts on before landing.
    const coast = clamp(velocity * 0.14, -5, 5)
    settle(clamp(Math.round(display.get() + coast), 0, max), velocity)
  }
  const onPointerLeave = () => {
    mouseY.current = null
    setHover(null)
  }

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    // Leave the browser its own shortcuts.
    if (event.metaKey || event.ctrlKey || event.altKey) return
    const jumps: Record<string, number> = {
      ArrowDown: current + 1,
      ArrowUp: current - 1,
      PageDown: current + 5,
      PageUp: current - 5,
      Home: 0,
      End: max,
    }
    const to = jumps[event.key]
    if (to === undefined) return
    event.preventDefault()
    pick(clamp(to, 0, max), event.repeat)
  }

  // Wheel over the list turns it a row per notch. At either end it lets the page scroll on.
  const onWheel = useEffectEvent((event: WheelEvent) => {
    // Pinching to zoom arrives as a wheel with ctrl held, and a sideways swipe isn't for the list.
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !toc.measured) return
    const turn = (event.deltaMode === 1 ? event.deltaY * 33 : event.deltaY) / WHEEL_PX_PER_ROW
    if (turn === 0) return
    const at = clamp(display.get(), 0, max)
    if (mode.current !== 'spin' && ((at <= 0 && turn < 0) || (at >= max && turn > 0))) return
    event.preventDefault()
    if (drag.current?.moved) return
    if (!wheeling.current) {
      grab()
      wheeling.current = true
      wheelAt.current = at
    }
    wheelAt.current = clamp(wheelAt.current + turn, 0, max)
    // A trackpad sends a stream of small steps. A mouse sends whole notches, which need easing.
    if (Math.abs(turn) >= 0.4 && !reduce) {
      animate(display, wheelAt.current, { ...PICK, onUpdate: scrubTo })
    } else {
      display.stop()
      display.set(wheelAt.current)
      scrubTo(wheelAt.current)
    }
    clearTimeout(idle.current)
    idle.current = setTimeout(() => settle(Math.round(wheelAt.current)), IDLE)
  })
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const handler = (event: WheelEvent) => onWheel(event)
    el.addEventListener('wheel', handler, { passive: false })
    return () => el.removeEventListener('wheel', handler)
  }, [])

  return {
    display,
    spinning,
    current,
    hover,
    /** Spread onto the interactive element. */
    bind: {
      ref: rootRef,
      onKeyDown,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onPointerLeave,
    },
  }
}
