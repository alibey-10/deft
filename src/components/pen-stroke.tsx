type Point = [x: number, y: number]

/** A whole number from `-reach` to `reach`, so the server and every browser draw the same line. */
function wobble(seed: number, i: number, reach: number) {
  const n = seed * 31 + i * 7 + 11
  return (((n * n * 73 + n * 179) % 1009) % (reach * 2 + 1)) - reach
}

/** Runs through the middle of each pair of points, which rounds every corner off. */
function curve(points: Point[]) {
  return points
    .slice(0, -1)
    .map(([x, y], i) => `Q${x} ${y} ${(x + points[i + 1][0]) / 2} ${(y + points[i + 1][1]) / 2}`)
    .join('')
}

/**
 * One strike through a word, drawn by hand (design-md.css has its size and timing). It is a shape
 * and not a line, so it can swell and thin like a felt pen's as it wanders. Units are hundredths of
 * an em.
 */
export function PenStroke({
  text,
  seed,
}: {
  /** What it crosses out. Only its length matters. */
  text: string
  /** Every seed is a different hand movement. */
  seed: number
}) {
  const length = text.length * 47
  const steps = Math.max(5, Math.round(length / 52))
  const top: Point[] = []
  const bottom: Point[] = []
  for (let i = 0; i <= steps; i++) {
    const x = Math.round((length * i) / steps)
    // It climbs a little to the right, as a right hand does.
    const y = 36 - Math.round((12 * i) / steps) + wobble(seed, i, 9)
    // The stylesheet adds an outline, which is what makes the ends round.
    const half = 2.5 + wobble(seed + 50, i, 3) / 2
    top.push([x, y - half])
    bottom.unshift([x, y + half])
  }
  const outline: Point[] = [...top, ...bottom, top[0], top[1]]
  const [from, to] = outline
  return (
    <svg aria-hidden data-slot="pen-stroke" viewBox={`0 0 ${length} 60`} preserveAspectRatio="none">
      <path d={`M${(from[0] + to[0]) / 2} ${(from[1] + to[1]) / 2}${curve(outline.slice(1))}Z`} />
    </svg>
  )
}
