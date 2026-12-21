import type { AnyRouter, ParsedLocation } from '@tanstack/react-router'

/*
 * Page transitions, on the browser's View Transitions API. The router snapshots the old page,
 * renders the new one, restores its scroll position, then the browser animates between the two.
 * The animations themselves are in styles.css ("Page transitions").
 *
 * React's `<ViewTransition>` can't do this here: it only runs for updates made in a transition,
 * and the router publishes its matches through an external store, which React updates synchronously.
 */

type ViewTransitionOptions = Extract<AnyRouter['options']['defaultViewTransition'], object>
type NavigationState = { __TSR_index?: number; __TSR_key?: string }

const stateOf = (location: ParsedLocation) => location.state as NavigationState

/** The name styles.css animates the shared element by. */
const MORPH_NAME = 'page-morph'

let morph: { path: string; from: DOMRect; elements: HTMLElement[] } | undefined
/** The history entry a browser gesture (Safari's edge swipe) has already animated to. */
let gestureKey: string | undefined

const isOnScreen = (element: HTMLElement) => {
  const { top, bottom, width } = element.getBoundingClientRect()
  return width > 0 && bottom > 0 && top < window.innerHeight
}

/**
 * The element standing for the page at `path`, marked with `data-morph={path}`: a skill's name or
 * an author's avatar. Nothing if it's off screen or there are several, since it couldn't be clear
 * which one the page grew out of.
 */
function findMorph(path: string) {
  const matches = [...document.querySelectorAll<HTMLElement>('[data-morph]')].filter(
    (element) => element.dataset.morph?.toLowerCase() === path && isOnScreen(element),
  )
  return matches.length === 1 ? matches[0] : undefined
}

/** Long lists skip rendering their off-screen rows (`content-visibility` in styles.css). */
const rowOf = (element: HTMLElement) =>
  element.closest<HTMLElement>('[data-slot=skill-ledger-item]')

function nameMorph(path: string, element: HTMLElement) {
  element.style.viewTransitionName = MORPH_NAME
  // A row that has just mounted counts as off screen until the next frame, too late to be captured.
  rowOf(element)?.style.setProperty('content-visibility', 'visible')
  morph = {
    path,
    from: morph?.from ?? element.getBoundingClientRect(),
    elements: [...(morph?.elements ?? []), element],
  }
}

/**
 * How long the shared element takes to get from one place to the other. A fixed time would make a
 * short hop drag and a trip across the screen rush; the square root keeps the long ones short.
 */
function morphDuration(from: DOMRect, to: DOMRect) {
  const distance = Math.hypot(to.x - from.x, to.y - from.y)
  return Math.round(Math.min(Math.max(160 + 7 * Math.sqrt(distance), 240), 300))
}

function clearMorph() {
  for (const element of morph?.elements ?? []) {
    element.style.viewTransitionName = ''
    rowOf(element)?.style.removeProperty('content-visibility')
  }
  morph = undefined
}

/** How deep a page sits: the sections, then a topic or an author, then a skill. */
const levelOf = ({ pathname }: ParsedLocation) =>
  pathname.startsWith('/skills/') ? 2 : pathname.split('/').filter(Boolean).length > 1 ? 1 : 0

/** `location.pathname` in the form `data-morph` uses. */
const morphPath = (location: ParsedLocation) => location.pathname.toLowerCase()

/** Runs just before the old page is captured: decides whether and how the navigation animates. */
const types: Exclude<ViewTransitionOptions['types'], Array<string>> = ({
  fromLocation,
  toLocation,
  pathChanged,
}) => {
  clearMorph()
  // Searching, sorting and switching a skill's file change the page in place.
  if (!fromLocation || !pathChanged) return false
  if (gestureKey && gestureKey === stateOf(toLocation).__TSR_key) return false
  // The command palette is still fading out over the page: that covers the change, and the header
  // and sidebar, captured on their own, would show through it.
  if (document.querySelector('[data-slot=dialog-overlay]')) return false

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Into a page from its row, or back out of a page to its row.
    for (const path of [morphPath(toLocation), morphPath(fromLocation)]) {
      const element = findMorph(path)
      if (!element) continue
      nameMorph(path, element)
      break
    }
  }

  // Side by side, like two topics in the sidebar: neither is further in, so nothing should slide.
  if (levelOf(fromLocation) === levelOf(toLocation)) return ['lateral']

  const back = (stateOf(toLocation).__TSR_index ?? 0) < (stateOf(fromLocation).__TSR_index ?? 0)
  return [back ? 'back' : 'forward']
}

/**
 * The router's `defaultViewTransition`. Off without transition types (before Chrome 125,
 * Safari 18.2 and Firefox 147): the router would then animate every navigation, down to each
 * keystroke in the search field. Those browsers switch pages instantly.
 */
export const pageTransition = (): ViewTransitionOptions | false =>
  typeof window !== 'undefined' && CSS.supports('selector(:active-view-transition-type(a))')
    ? { types }
    : false

const isTransitioning = () => document.documentElement.matches(':active-view-transition')

/**
 * While pages animate the browser sends every click to <html>, so clicking through a list quickly
 * would drop every other click. Pressing ends the animation, and the click then goes to whatever
 * is under it.
 */
function keepClicksWorking() {
  const onPage = (event: Event) => event.target === document.documentElement
  let pressed = false

  window.addEventListener('pointerdown', (event) => {
    pressed = onPage(event) && isTransitioning()
    if (!pressed) return
    for (const animation of document.getAnimations()) {
      const { effect } = animation
      if (effect instanceof KeyframeEffect && effect.pseudoElement?.startsWith('::view-transition'))
        animation.finish()
    }
  })

  window.addEventListener('click', (event) => {
    if (!onPage(event) || !(pressed || isTransitioning())) return
    pressed = false
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const { clientX, clientY } = event
    const deliver = () => {
      if (isTransitioning()) return requestAnimationFrame(deliver)
      const target = document.elementFromPoint(clientX, clientY)
      target?.closest<HTMLElement>('a[href], button')?.click()
    }
    deliver()
  })
}

/** Finishes each navigation while the new page is in place but not yet captured. */
export function setupPageTransitions(router: AnyRouter) {
  if (typeof window === 'undefined') return

  window.addEventListener(
    'popstate',
    (event) => {
      gestureKey = event.hasUAVisualTransition
        ? (event.state as NavigationState | null)?.__TSR_key
        : undefined
    },
    // Ahead of the router's own listener, which starts the navigation.
    { capture: true },
  )

  keepClicksWorking()

  router.subscribe('onRendered', ({ fromLocation, pathChanged }) => {
    if (!fromLocation || !pathChanged) return
    if (morph) {
      const element = findMorph(morph.path)
      if (element) {
        const duration = morphDuration(morph.from, element.getBoundingClientRect())
        document.documentElement.style.setProperty('--page-morph-duration', `${duration}ms`)
        nameMorph(morph.path, element)
      }
    }
    // The link that was followed is gone with the old page. Keyboard and screen reader users
    // carry on from the new page's content instead of the top of the document.
    if (document.activeElement === document.body) {
      document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true })
    }
  })
}
