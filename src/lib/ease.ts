/*
 * Motion tokens shared with shadbox (`src/lib/ease.ts` there), so the lightbox ported from it
 * moves the same way. Only the ones Deft uses are copied.
 */

/** Entrances and fades: fast start, long settle. */
export const EASE_OUT = [0.16, 1, 0.3, 1] as const

/** Shared-layout glides: an element morphing between two places, such as a card into a viewer. */
export const SPRING_LAYOUT = {
  type: 'spring',
  stiffness: 360,
  damping: 32,
  mass: 0.6,
} as const
