/**
 * How far the hand wanders and how coarse the grain is, in pixels. Filters can't follow the font
 * size, so the largest type has its own: the same drawing, seen from as far away.
 */
const PENCILS = {
  pencil: { wander: 4, hand: 0.037, grain: 0.9 },
  'pencil-large': { wander: 9, hand: 0.015, grain: 0.6 },
}

function Pencil({ id }: { id: keyof typeof PENCILS }) {
  const { wander, hand, grain } = PENCILS[id]
  return (
    <filter id={id} x="-2%" y="-10%" width="104%" height="120%" colorInterpolationFilters="sRGB">
      <feTurbulence
        type="fractalNoise"
        baseFrequency={hand}
        numOctaves="2"
        seed="65"
        result="hand"
      />
      <feDisplacementMap
        in="SourceGraphic"
        in2="hand"
        scale={wander}
        xChannelSelector="R"
        yChannelSelector="G"
        result="wandering"
      />
      <feTurbulence type="fractalNoise" baseFrequency={grain} numOctaves="2" seed="4" />
      <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 2.25" result="grain" />
      <feComposite in="wandering" in2="grain" operator="in" />
    </filter>
  )
}

/**
 * Display type as if drawn in pencil: its edges wander and the paper's grain shows through. It is
 * still text, in the site's own typeface. Made for the homepage's headline, which is about 60px on
 * phones and up to three times that from `md`, where styles.css changes to the large pencil.
 */
export function PencilText({ children }: { children: React.ReactNode }) {
  return (
    <span data-slot="pencil-text">
      {/* Not `display: none`, which turns the filters off in some browsers. */}
      <svg aria-hidden width="0" height="0" className="absolute">
        <Pencil id="pencil" />
        <Pencil id="pencil-large" />
      </svg>
      {children}
    </span>
  )
}
