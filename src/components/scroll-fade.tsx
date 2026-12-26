import { useEffect, useRef } from 'react'

import { ProgressiveBlur } from '#/components/progressive-blur.tsx'

/** Scroll distance, in px, over which the band goes from nothing to full strength. */
const RAMP = 160

/**
 * A band under the site header where content blurs and fades out as it scrolls up, instead of
 * being cut off by the header's hard edge. Render it as the first child of the scrolling column:
 * it sticks just below the header and takes no layout space.
 *
 * Nothing is under the header at the top of the page, so there it's invisible, and it builds up
 * over the first stretch of scrolling. A reading sheet brings its own, which replaces the page's.
 * It reaches into the gutters because a blur is cut off at its box's edge: flush with the column,
 * it would slice whatever sits against that edge, like the avatars in a list.
 * Sticky asides in the column sit above it (`z-16`) so their tops never look blurred.
 */
export function ScrollFade() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let shown = ''
    const update = () => {
      const t = Math.min(1, Math.max(0, window.scrollY / RAMP))
      const strength = (t * t * (3 - 2 * t)).toFixed(3)
      if (strength === shown) return
      shown = strength
      el.style.setProperty('--strength', strength)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <ProgressiveBlur
      ref={ref}
      className="header-fade sticky top-14 z-15 -mx-4 -mt-(--page-top) -mb-[calc(2.75rem-var(--page-top))] h-11 lg:-mx-6"
    />
  )
}
