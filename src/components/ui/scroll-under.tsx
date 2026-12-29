import {
  createContext,
  use,
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type RefObject,
} from 'react'
import { cn } from 'cn'

/*
 * A list that scrolls under a bar stuck below the site header, with depth: its items move away as
 * they reach the bar, which casts a shadow on them. The variants differ in how the items go:
 *
 *   <WheelScrollUnder aria-label="All skills">
 *     <ScrollUnderBar>…</ScrollUnderBar>
 *     <ScrollUnderContent>
 *       <ul>
 *         <ScrollUnderItem>…</ScrollUnderItem>
 *       </ul>
 *     </ScrollUnderContent>
 *   </WheelScrollUnder>
 *
 * The effects are CSS driven by the page's scroll (styles/scroll-under.css), which also holds each
 * variant's values and the bar's position. With reduced motion, or in a browser without
 * scroll-driven animation, items stay flat and only the shadow shows.
 */

/** Scroll distance, in px, over which the bar's shadow comes in. */
const SHADOW_RAMP = 48

interface ScrollUnderContextValue {
  actions: {
    /** Brings the start of the list back up to the bar, if it has scrolled past. */
    scrollToStart: () => void
  }
  meta: {
    barRef: RefObject<HTMLDivElement | null>
    contentRef: RefObject<HTMLDivElement | null>
  }
}

const ScrollUnderContext = createContext<ScrollUnderContextValue | null>(null)

/** For what's inside a `WheelScrollUnder` or `SinkScrollUnder`, such as a search in its bar. */
function useScrollUnder() {
  const context = use(ScrollUnderContext)
  if (!context) {
    throw new Error('useScrollUnder must be used inside WheelScrollUnder or SinkScrollUnder')
  }
  return context
}

type ScrollUnderProps = ComponentPropsWithoutRef<'section'>

/** What the variants share. Not exported: a variant is picked by its component. */
function ScrollUnderRoot({
  effect,
  className,
  ...props
}: ScrollUnderProps & { effect: 'wheel' | 'sink' }) {
  const rootRef = useRef<HTMLElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  const scrollToStart = () => {
    if (!rootRef.current || !barRef.current) return
    const past =
      barRef.current.getBoundingClientRect().top - rootRef.current.getBoundingClientRect().top
    if (past > 0) window.scrollBy({ top: -past, behavior: 'instant' })
  }

  return (
    <ScrollUnderContext value={{ actions: { scrollToStart }, meta: { barRef, contentRef } }}>
      <section
        ref={rootRef}
        data-slot="scroll-under"
        data-effect={effect}
        className={cn('flex flex-col gap-6', className)}
        {...props}
      />
    </ScrollUnderContext>
  )
}

/** Items roll back over a drum, like a picker's, until they turn out of sight. */
function WheelScrollUnder(props: ScrollUnderProps) {
  return <ScrollUnderRoot effect="wheel" {...props} />
}

/** Items drop back: they shrink, dim and soften. */
function SinkScrollUnder(props: ScrollUnderProps) {
  return <ScrollUnderRoot effect="sink" {...props} />
}

/**
 * The bar that sticks. Give it an opaque child. It covers the gap up to the header with the page's
 * colour, a little wider than itself so nothing shows at the sides.
 */
function ScrollUnderBar({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  const {
    meta: { barRef, contentRef },
  } = useScrollUnder()

  // Written straight to the element: it changes with every scroll, and only the CSS reads it.
  useEffect(() => {
    let shown = ''
    const update = () => {
      const bar = barRef.current
      const content = contentRef.current
      if (!bar || !content) return
      const under = bar.getBoundingClientRect().bottom - content.getBoundingClientRect().top
      const strength = Math.min(1, Math.max(0, under / SHADOW_RAMP)).toFixed(3)
      if (strength === shown) return
      shown = strength
      bar.style.setProperty('--strength', strength)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [barRef, contentRef])

  return (
    <div
      ref={barRef}
      data-slot="scroll-under-bar"
      className={cn(
        'sticky top-(--scroll-under-top) z-16 rounded-lg before:pointer-events-none before:absolute before:-inset-x-1 before:-top-4 before:bottom-2 before:-z-10 before:bg-background',
        className,
      )}
      {...props}
    />
  )
}

/** What scrolls under the bar. Links and buttons in it stop clear of the effect when focused. */
function ScrollUnderContent({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  const {
    meta: { contentRef },
  } = useScrollUnder()
  return (
    <div
      ref={contentRef}
      data-slot="scroll-under-content"
      className={cn('flex flex-col gap-4', className)}
      {...props}
    />
  )
}

/** One row of the list. Outside a `ScrollUnder` it's a plain `li`, so a shared list can use it. */
function ScrollUnderItem(props: ComponentPropsWithoutRef<'li'>) {
  return <li data-scroll-under-item="" {...props} />
}

export {
  WheelScrollUnder,
  SinkScrollUnder,
  ScrollUnderBar,
  ScrollUnderContent,
  ScrollUnderItem,
  useScrollUnder,
}
