import { useEffect, useId } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'

/* Drawn in the sidebar's own units, 256 wide: a 32 high row of tabs, and the panel's shoulders. */
const BASE = 31.5
/** Where the panel's own border (`.tab-panel` in styles.css) takes over from the drawing. */
const FOOT = 44
const RADIUS = 10
const [LEFT, RIGHT] = [0.5, 255.5]
/**
 * The sides of the two tabs that face each other, two corners apart so their curves can meet
 * halfway through a switch. The outer sides are the panel's own edges.
 */
const INNER = [118, 138] as const
/** How high the panel's top edge stands over the open tab, and how far it lifts for the pointer. */
const OPEN = 31
const HOVER = 3.5

const round = (n: number) => Math.round(n * 100) / 100

/** Where a tab steps down to the panel's top edge. A low step keeps long, shallow corners. */
function step(height: number) {
  const top = round(BASE - height)
  const rise = round(Math.min(RADIUS, height / 2))
  return { top, rise, high: round(top + rise), low: round(BASE - rise) }
}

/** The top of the block: up the left edge, over both tabs, and down the right edge. */
function outline(first: number, second: number) {
  const a = step(first)
  const b = step(second)
  const r = RADIUS
  const [left, right] = INNER
  return (
    `M${LEFT} ${FOOT}V${a.top + r}A${r} ${r} 0 0 1 ${LEFT + r} ${a.top}` +
    `H${left - r}A${r} ${a.rise} 0 0 1 ${left} ${a.high}V${a.low}A${r} ${a.rise} 0 0 0 ${left + r} ${BASE}` +
    `H${right - r}A${r} ${b.rise} 0 0 0 ${right} ${b.low}V${b.high}A${r} ${b.rise} 0 0 1 ${right + r} ${b.top}` +
    `H${RIGHT - r}A${r} ${r} 0 0 1 ${RIGHT} ${b.top + r}V${FOOT}`
  )
}

/** A height that springs to its target without a bounce, and can turn around halfway. */
function useHeight(target: number) {
  const height = useMotionValue(target)
  const reduceMotion = useReducedMotion() ?? false

  useEffect(() => {
    if (reduceMotion) return height.jump(target)
    // The lift under the pointer is small, so it answers a little faster than a switch.
    const speed = Math.max(height.get(), target) <= HOVER + 0.5 ? 26 : 21
    const controls = animate(height, target, {
      type: 'spring',
      stiffness: speed ** 2,
      damping: speed * 2,
      restDelta: 0.05,
      restSpeed: 0.5,
    })
    return () => controls.stop()
  }, [height, target, reduceMotion])

  return height
}

/**
 * The top of the tabs' panel. The open tab and the panel are one shape inside one border: the panel's top edge simply stands higher over the open tab, flush with the panel's side.
 * Switching hands that height over, so the edge comes down on one side while it rises on the other.
 * It breaks around the labels as it passes them.
 */
export function TabLine({ active, hovered }: { active: 0 | 1; hovered?: 0 | 1 }) {
  const target = (tab: 0 | 1) => (tab === active ? OPEN : tab === hovered ? HOVER : 0)
  const id = useId()
  const first = useHeight(target(0))
  const second = useHeight(target(1))
  const d = useTransform([first, second], ([a, b]: number[]) => outline(a, b))

  return (
    <svg
      aria-hidden
      data-slot="tab-line"
      viewBox="0 0 256 44"
      fill="none"
      className="pointer-events-none absolute inset-x-0 top-0 -z-1 h-11 w-full"
    >
      <clipPath id={`${id}-labels`}>
        {/* Everything but a box around each label. */}
        <path clipRule="evenodd" d="M0 0H256V44H0ZM29 6H89V26H29ZM167 6H227V26H167Z" />
      </clipPath>
      <motion.path d={d} stroke="var(--panel-line)" clipPath={`url(#${id}-labels)`} />
    </svg>
  )
}
