import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react'

/*
 * Ported from shadbox (`src/lib/hooks/use-modal-scope.ts`), minus its same-origin iframe key
 * forwarding, which Deft's viewers don't need.
 */

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not(:disabled)',
  "input:not(:disabled):not([type='hidden'])",
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  "[tabindex]:not([tabindex='-1'])",
].join(',')

const inertOwners = new Map<HTMLElement, { count: number; previous: boolean }>()
let scrollOwners = 0
let previousOverflow = ''

/**
 * While `open`, a portal root owns the page: its siblings go inert, the page stops scrolling,
 * focus moves in and stays in, Escape closes, and focus returns to the trigger afterwards.
 */
export function useModalScope(
  open: boolean,
  root: RefObject<HTMLElement | null>,
  panel: RefObject<HTMLElement | null>,
  onClose: () => void,
) {
  const close = useRef(onClose)
  useLayoutEffect(() => {
    close.current = onClose
  })
  useEffect(() => {
    if (!open || !root.current || !panel.current) return
    const returnFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const siblings = Array.from(document.body.children).filter(
      (element): element is HTMLElement =>
        element instanceof HTMLElement && element !== root.current,
    )
    for (const element of siblings) {
      const owner = inertOwners.get(element) ?? { count: 0, previous: element.inert }
      owner.count += 1
      inertOwners.set(element, owner)
      element.inert = true
    }
    if (scrollOwners++ === 0) {
      previousOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
    }
    const focusables = () =>
      Array.from(panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? []).filter(
        (element) => element.tabIndex >= 0 && !element.closest('[inert]'),
      )
    const focusFirst = () => (focusables()[0] ?? panel.current)?.focus({ preventScroll: true })
    focusFirst()
    const onFocus = (event: FocusEvent) => {
      if (
        event.target instanceof Node &&
        !panel.current?.contains(event.target) &&
        !root.current?.inert
      )
        focusFirst()
    }
    const onKey = (event: KeyboardEvent) => {
      if (root.current?.inert) return
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        close.current()
      }
      if (event.key !== 'Tab') return
      const elements = focusables()
      const first = elements[0]
      const last = elements[elements.length - 1]
      if (!first || !last) {
        event.preventDefault()
        panel.current?.focus()
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('focusin', onFocus)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('focusin', onFocus)
      document.removeEventListener('keydown', onKey)
      for (const element of siblings) {
        const owner = inertOwners.get(element)
        if (owner && --owner.count === 0) {
          element.inert = owner.previous
          inertOwners.delete(element)
        }
      }
      if (--scrollOwners === 0) document.body.style.overflow = previousOverflow
      if (returnFocus?.isConnected && !returnFocus.closest('[inert]'))
        returnFocus.focus({ preventScroll: true })
    }
  }, [open, root, panel])
}
