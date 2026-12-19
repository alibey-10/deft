import { useEffect, useRef } from 'react'

import { ProgressiveBlur } from '#/components/progressive-blur.tsx'

/**
 * A band under the site header where content blurs and fades out as it scrolls up, instead of
 * being cut off by the header's hard edge. Render it as the first child of the scrolling column:
 * it sticks just below the header and takes no layout space.
 *
 * At rest it would sit over the top of the page, so it stays hidden until the page has scrolled.
 * Sticky asides in the column sit above it (`z-16`) so their tops never look blurred.
 */
export function ScrollFade() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      el.dataset.scrolled = String(window.scrollY > 8)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <ProgressiveBlur
      ref={ref}
      data-scrolled="false"
      className="scroll-fade sticky top-14 z-15 -mt-10 -mb-14 h-24"
    />
  )
}
