import { useId, type PointerEvent as ReactPointerEvent } from 'react'
import { motion, useTransform, type MotionValue } from 'motion/react'
import { cn } from 'cn'

import { useTocSpin } from '#/hooks/use-toc-spin.ts'
import { clamp } from '#/hooks/use-toc.ts'
import type { TocEntry } from '#/lib/skill-content.ts'

const ITEM = 32 // px row height, and the drag distance for one row
const FLAT = 80 // px either side of centre that stays flat: about five rows in all
const CURL = 72 // px radius of the bend at each edge: two or three rows roll over it
const HALF = FLAT + CURL
const HEIGHT = 2 * HALF
/** Flat-length of strip a full-radius curl can hold before rows pass a quarter turn. */
const ARC = (CURL * Math.PI) / 2
/** Far enough back that letters on a curl get shorter without starting to slant. */
const PERSPECTIVE = 1600
/** Blur, in px, of a row turned a full quarter over a curl. */
const CURL_BLUR = 5

/**
 * How the list is framed for a given `display` (the fractional row in the band).
 *
 * The list scrolls under a camera that is pinned at the ends, so the first row sits at the top
 * edge and the last at the bottom edge, and the band travels along the list there instead of
 * leaving empty space. Each edge curls only as far as rows actually run past it: the curl's
 * radius grows from nothing to CURL as the overflow builds, like paper that only bends once it
 * runs off the desk.
 */
type Frame = {
  camera: number
  top: number
  rTop: number
  bottom: number
  rBottom: number
  band: number
  /** How far, in px, the whole list has been pulled past its first or last row. */
  give: number
}

function frameFor(display: number, n: number): Frame {
  const half = Math.min(HEIGHT, n * ITEM) / 2
  const max = Math.max(0, n - 1)
  const v = clamp(display, 0, max)
  const pin = (half - ITEM / 2) / ITEM // camera row that puts row 0 flush with the top edge
  const camera = max - pin < pin ? pin : clamp(v, pin, max - pin)
  const overTop = -half - ((0 - camera) * ITEM - ITEM / 2)
  const overBottom = (max - camera) * ITEM + ITEM / 2 - half
  const rTop = CURL * clamp(overTop / ARC, 0, 1)
  const rBottom = CURL * clamp(overBottom / ARC, 0, 1)
  return {
    camera,
    top: -half + rTop,
    rTop,
    bottom: half - rBottom,
    rBottom,
    band: (v - camera) * ITEM,
    give: (v - display) * ITEM,
  }
}

/** Places a point of the strip (px from centre, unbent) under a frame's edge curls. */
function bendIn(offset: number, f: Frame) {
  const above = offset < f.top
  if (!above && offset <= f.bottom) return { at: offset, z: 0, turn: 0, visible: true }
  const r = above ? f.rTop : f.rBottom
  const edge = above ? f.top : f.bottom
  const s = above ? -1 : 1
  const phi = r < 0.5 ? Infinity : Math.abs(offset - edge) / r
  if (phi >= Math.PI / 2) return { at: edge + s * r, z: -r, turn: s * 90, visible: false }
  return {
    at: edge + s * r * Math.sin(phi),
    z: -r * (1 - Math.cos(phi)),
    turn: (s * phi * 180) / Math.PI,
    visible: true,
  }
}

/** Inverse of `bendIn`: fractional row index under a screen offset. */
function indexIn(screen: number, f: Frame) {
  const px = screen - f.give
  let flat = px
  if (px < f.top && f.rTop > 0.5)
    flat = f.top - f.rTop * Math.asin(clamp((f.top - px) / f.rTop, 0, 1))
  else if (px > f.bottom && f.rBottom > 0.5)
    flat = f.bottom + f.rBottom * Math.asin(clamp((px - f.bottom) / f.rBottom, 0, 1))
  return f.camera + flat / ITEM
}

/** Light falls off as a surface turns away, and is gone before a row thins to a smudge. */
const shade = (turn: number) => Math.max(0, (Math.cos((turn * Math.PI) / 180) - 0.5) / 0.5) ** 1.2

/** Focus falls off too: rows stay sharp as they start to turn, then blur as they roll over. */
const defocus = (turn: number) => {
  const px = CURL_BLUR * Math.min(1, Math.abs(turn) / 90) ** 2
  return px < 0.1 ? 'none' : `blur(${px.toFixed(2)}px)`
}

/** Shows the whole heading on hover, but only when there wasn't room for it. */
const titleIfCut = (event: ReactPointerEvent<HTMLElement>) => {
  const el = event.currentTarget
  el.title = el.scrollWidth > el.clientWidth ? (el.textContent ?? '') : ''
}

/**
 * Interactive table of contents: the middle is a flat, readable list, while rows leaving at
 * the top and bottom roll over a short 3D curl. Tracks reading position with a detent and can
 * be dragged, flicked, wheeled, tapped, or keyed to scrub the page.
 */
export function TableOfContents(props: { entries: TocEntry[]; title?: string }) {
  if (props.entries.length === 0) return null
  // Another file is another list, so nothing carries over from the last one.
  return <Contents key={props.entries.map((entry) => entry.id).join('|')} {...props} />
}

function Contents({ entries, title = 'On this skill' }: { entries: TocEntry[]; title?: string }) {
  const listId = useId()
  const n = entries.length
  const minDepth = Math.min(...entries.map((entry) => entry.depth))
  const { display, spinning, current, hover, bind } = useTocSpin(entries, {
    rowHeight: ITEM,
    indexAt: (px, v) => indexIn(px, frameFor(v, n)),
  })
  const frame = useTransform(display, (v) => frameFor(v, n))
  const bandY = useTransform(frame, (f) => f.band + f.give)

  return (
    <nav aria-label="Table of contents" className="flex flex-col gap-3 select-none">
      <h2 className="text-sm font-medium text-foreground">{title}</h2>

      <div
        {...bind}
        tabIndex={0}
        role="listbox"
        aria-label="Sections"
        aria-activedescendant={`${listId}-${current}`}
        className={cn(
          'group/toc relative -mx-3 touch-none outline-none',
          spinning ? 'cursor-grabbing' : 'cursor-pointer',
        )}
        // Seen from the text's left edge, so rows roll straight back instead of drifting inwards.
        style={{
          height: Math.min(HEIGHT, n * ITEM),
          perspective: PERSPECTIVE,
          perspectiveOrigin: '12px 50%',
        }}
      >
        {/* The current row's band: holds the middle while the list moves through it, and slides
            to the first or last rows once the list is pinned to an edge. */}
        <motion.div
          aria-hidden
          data-slot="toc-current"
          data-held={spinning || undefined}
          className="pointer-events-none absolute inset-x-0 rounded-[10px] outline-ring group-focus-visible/toc:outline-2"
          style={{ height: ITEM, top: `calc(50% - ${ITEM / 2}px)`, y: bandY }}
        >
          <span className="absolute inset-y-2.5 left-[5px] w-0.5 rounded-full bg-redline" />
        </motion.div>

        {entries.map((entry, index) => (
          <Row
            key={entry.id}
            id={`${listId}-${index}`}
            index={index}
            count={n}
            text={entry.text}
            depth={entry.depth - minDepth}
            frame={frame}
            current={index === current}
            read={index < current}
            hovered={index === hover}
          />
        ))}
      </div>
    </nav>
  )
}

function Row({
  id,
  index,
  count,
  text,
  depth,
  frame,
  current,
  read,
  hovered,
}: {
  id: string
  index: number
  count: number
  text: string
  depth: number
  frame: MotionValue<Frame>
  current: boolean
  read: boolean
  hovered: boolean
}) {
  const place = useTransform(frame, (f) => {
    const p = bendIn((index - f.camera) * ITEM, f)
    return { ...p, at: p.at + f.give }
  })
  const transform = useTransform(
    place,
    (p) => `translateY(-50%) translateY(${p.at}px) translateZ(${p.z}px) rotateX(${-p.turn}deg)`,
  )
  // Fade with the turn so rows dim as they roll under, like light falling off a curve.
  const opacity = useTransform(place, (p) => (p.visible ? shade(p.turn) : 0))
  const visibility = useTransform(place, (p) => (p.visible ? 'visible' : 'hidden'))
  const filter = useTransform(place, (p) => defocus(p.turn))

  return (
    <motion.div
      id={id}
      role="option"
      aria-selected={current}
      // Rows that have rolled out of sight are hidden, so the list has to say how long it is.
      aria-setsize={count}
      aria-posinset={index + 1}
      className={cn(
        'absolute inset-x-0 top-1/2 flex items-center px-3 will-change-transform [backface-visibility:hidden]',
        'transition-[color,font-weight] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
        current && 'font-medium',
        current || hovered
          ? 'text-foreground'
          : read
            ? 'text-foreground/75'
            : 'text-muted-foreground',
      )}
      style={{ height: ITEM, transform, opacity, visibility, filter }}
    >
      <span className="flex min-w-0 items-center gap-2 text-sm" style={{ paddingLeft: depth * 12 }}>
        {depth > 0 && <span aria-hidden className="h-px w-2 shrink-0 bg-current opacity-50" />}
        <span className="truncate" onPointerEnter={titleIfCut}>
          {text}
        </span>
      </span>
    </motion.div>
  )
}
