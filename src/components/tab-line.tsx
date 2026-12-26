import { useEffect, useId } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'

/* Drawn in the sidebar's own units: 256 by 32, two tabs of 128. */
const BASE = 31.5
const RADIUS = 6.5
/** How high the line stands over the open tab, and how far it lifts to answer the pointer. */
const OPEN = 31
const HOVER = 3.5
/** The left and right sides of each tab's step. */
const STEPS = [
  [7, 121],
  [135, 249],
] as const

const round = (n: number) => Math.round(n * 100) / 100

/** The line across one tab, stepping up by `height`. A low step gets long, shallow corners. */
function step([left, right]: (typeof STEPS)[number], height: number) {
  if (height < 0.15) return ''
  const top = round(BASE - height)
  const rise = Math.min(RADIUS, height / 2)
  const run = round(height < 8 ? 6 + ((RADIUS - 6) * height) / 8 : rise)
  const [low, high] = [round(BASE - rise), round(top + rise)]
  return (
    `H${left - run}Q${left} ${BASE} ${left} ${low}V${high}Q${left} ${top} ${left + run} ${top}` +
    `H${right - run}Q${right} ${top} ${right} ${high}V${low}Q${right} ${BASE} ${right + run} ${BASE}`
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
 * The mark under a pair of tabs: one line that steps up and over the open one. Switching hands the
 * step over, so the line lies down under one label while it rises over the other. It breaks around
 * the labels as it passes them.
 *
 * Light comes from above, as on the reading sheet: the open tab is a shade deeper along its top
 * edge, and the line is strongest there. Both fade on the way down, so the tab opens into the
 * column and the line under it stays quiet.
 */
export function TabLine({ active, hovered }: { active: 0 | 1; hovered?: 0 | 1 }) {
  const target = (tab: 0 | 1) => (tab === active ? OPEN : tab === hovered ? HOVER : 0)
  const id = useId()
  const first = useHeight(target(0))
  const second = useHeight(target(1))
  const d = useTransform(
    [first, second],
    ([a, b]: number[]) => `M0 ${BASE}${step(STEPS[0], a)}${step(STEPS[1], b)}H256`,
  )

  return (
    <svg
      aria-hidden
      data-slot="tab-line"
      viewBox="0 0 256 32"
      fill="none"
      className="pointer-events-none absolute inset-0 -z-1 size-full"
    >
      <defs>
        <linearGradient
          id={`${id}-fill`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="0"
          y2="32"
        >
          <stop stopColor="var(--tint)" className="[stop-opacity:0.045] dark:[stop-opacity:0.11]" />
          <stop offset="1" stopColor="var(--tint)" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id={`${id}-line`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="0"
          y2="32"
        >
          <stop stopColor="var(--foreground)" stopOpacity="0.55" />
          <stop offset="1" stopColor="var(--foreground)" stopOpacity="0.24" />
        </linearGradient>
        <clipPath id={`${id}-labels`}>
          {/* Everything but a box around each label. */}
          <path clipRule="evenodd" d="M0 0H256V32H0ZM34 6H94V26H34ZM162 6H222V26H162Z" />
        </clipPath>
      </defs>
      <motion.path d={d} fill={`url(#${id}-fill)`} />
      <motion.path d={d} stroke={`url(#${id}-line)`} clipPath={`url(#${id}-labels)`} />
    </svg>
  )
}
