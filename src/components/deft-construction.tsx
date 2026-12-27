import { cn } from 'cn'

/**
 * The outline of `DeftLogo`, in tenths of its units so that every edge is a whole number. `d` and
 * `e` are built on one circle (R62), the hooks of the f and the t on another (R52).
 */
const LETTERS = [
  'M108 101.01A62 62 0 1 0 106.66 200H132V40H108ZM108 150A38 38 0 1 0 32 150A38 38 0 1 0 108 150Z',
  'M282 150A62 62 0 1 0 267.49 189.85L249.11 174.43A38 38 0 0 1 183.94 162H282ZM183.94 138A38 38 0 0 1 256.06 138Z',
  'M303 88H323V80A52 52 0 0 1 375 28H385V52H375A28 28 0 0 0 347 80V88H413V55H437V88H473V112H437V160A28 28 0 0 0 465 188H477V212H465A52 52 0 0 1 413 160V112H347V200H323V112H303Z',
].join('')

/** The crossbar's hatch: lines at -45°, 12 apart, cut to its 170 × 24 box. */
const HATCH = [
  'M303 100l12-12',
  ...Array.from({ length: 13 }, (_, i) => `M${303 + i * 12} 112l24-24`),
  'M459 112l14-14M471 112l2-2',
].join('')

/**
 * The wordmark as a construction drawing, after Plotter (/skills/pasqualevitiello/plotter): 1px
 * outlines, with the crossbar that the f and the t share picked out by hatching. Wide, tall screens
 * draw it at its native size with its measurements; the rest get the same drawing without them.
 *
 * Lines stay 1px at every size. The half-pixel shift puts them on whole pixels, not between two.
 */
export function DeftConstruction({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 28 477 184"
      aria-hidden
      className={cn(
        'h-[4.6rem] w-auto translate-[0.5px] overflow-visible select-none *:[vector-effect:non-scaling-stroke] md:h-[5.75rem] lg:h-[8.625rem] xl:[@media(min-height:49rem)]:h-[11.5rem]',
        className,
      )}
      fill="none"
      stroke="currentColor"
    >
      {/* The top of the bowls, which is also the top of the crossbar, and the baseline. */}
      <path opacity={0.14} d="M0 88H100M140 88H295M481 88H517M0 200H106M132 200H323M347 200H517" />
      {/* The rest of the circle behind each hook. */}
      <path
        opacity={0.32}
        className="[stroke-dasharray:2_2] xl:[@media(min-height:49rem)]:[stroke-dasharray:3_5]"
        d="M323 80A52 52 0 1 0 385 28.97M413 160A52 52 0 1 1 477 210.6"
      />
      <path opacity={0.18} d={HATCH} />
      <path d={LETTERS} />

      <g className="hidden *:[vector-effect:non-scaling-stroke] xl:[@media(min-height:49rem)]:block">
        <path opacity={0.14} strokeDasharray="8 3 1 3" d="M70 80V220M220 80V220M0 150H290" />
        {/* Centers, radii, the width of a stem and the callout's leader. */}
        <path
          opacity={0.32}
          d="M65 150h10M70 145v10M215 150h10M220 145v10M370 80h10M375 75v10M460 160h10M465 155v10M70 150L26.16 106.16m0 6v-6h6M375 80L338.23 43.23m0 6v-6h6M108 32V14M132 32V14M108 22h6M126 22h6M104 26l8-8M128 26l8-8M461 88V52"
        />
        <g fill="currentColor" stroke="none" fontSize={11}>
          <text x={120} y={25.5} textAnchor="middle" opacity={0.5}>
            u
          </text>
          <text x={22} y={104} textAnchor="end" opacity={0.5}>
            R62
          </text>
          <text x={334} y={41} textAnchor="end" opacity={0.5}>
            R52
          </text>
          <text x={447} y={45} opacity={0.72}>
            Shared crossbar
          </text>
        </g>
      </g>
    </svg>
  )
}
