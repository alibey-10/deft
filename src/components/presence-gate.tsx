import { useIsPresent } from 'motion/react'
import type { ReactNode } from 'react'

/* Ported from shadbox (`src/lib/presence-gate.tsx`). */

export interface PresenceGateRenderProps {
  /**
   * False from the render that starts the exit animation onward. An overlay kept in the tree by
   * `AnimatePresence` is still the topmost thing on the page, so anything decided from `open`
   * alone stays true for the whole exit; this boolean already knows the overlay is leaving.
   */
  isPresent: boolean
  /**
   * Spread onto every layer that takes pointer events while the overlay is open. Interaction is
   * released in the commit that starts the exit while the visual exit keeps playing. A layer that
   * never takes pointer events takes `inert={!isPresent}` alone, so its `pointer-events-none`
   * isn't overwritten.
   */
  gate: {
    inert: boolean
    style: { pointerEvents: 'auto' | 'none' }
  }
}

/**
 * Reads the presence of the subtree it renders and hands it down. `useIsPresent` only answers
 * inside the `AnimatePresence` subtree, so it has to be read one component below the owner.
 */
export function PresenceGate({
  children,
}: {
  children: (props: PresenceGateRenderProps) => ReactNode
}) {
  const isPresent = useIsPresent()
  return children({
    isPresent,
    gate: { inert: !isPresent, style: { pointerEvents: isPresent ? 'auto' : 'none' } },
  })
}
