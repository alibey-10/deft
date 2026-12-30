/*
 * The wheel that rows turn on in the skills page's list (styles/scroll-under.css), seen whole. The
 * card's renderer has no 3D, so each row is moved and squashed to where the turn would put it.
 */

export const WHEEL_ROW = 92
const RADIUS = 380
const PERSPECTIVE = 1400
/** What's left of a row's opacity where the wheel is edge on. */
const EDGE_OPACITY = 0.25

/** The last angle that isn't hidden behind the wheel's own curve. */
const LIMB = Math.acos(RADIUS / (PERSPECTIVE + RADIUS))

const project = (angle: number) => {
  const scale = PERSPECTIVE / (PERSPECTIVE + RADIUS * (1 - Math.cos(angle)))
  return { y: RADIUS * Math.sin(angle) * scale, scale }
}

/**
 * Where the row that many places from the front one is: how far its middle is from the wheel's,
 * how much smaller it looks, and its opacity. Nothing for a row that has turned out of sight.
 */
export function wheelRow(place: number) {
  const angle = (place * WHEEL_ROW) / RADIUS
  const half = WHEEL_ROW / RADIUS / 2
  const from = Math.max(angle - half, -LIMB)
  const to = Math.min(angle + half, LIMB)
  if (from >= to) return null
  const [top, bottom] = [project(from).y, project(to).y]
  return {
    y: (top + bottom) / 2,
    scaleX: project((from + to) / 2).scale,
    scaleY: (bottom - top) / WHEEL_ROW,
    opacity: 1 - (1 - EDGE_OPACITY) * (Math.abs(angle) / (Math.PI / 2)),
  }
}
