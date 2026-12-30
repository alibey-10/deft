import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type AnimationPlaybackControls,
  type MotionStyle,
} from 'motion/react'

import { GenericHero } from '#/components/home/generic-hero.tsx'
import { HeroActions } from '#/components/home/hero-actions.tsx'
import { HeroIndex } from '#/components/home/hero-index.tsx'
import { PencilText } from '#/components/pencil-text.tsx'

/** Where the line rests, as a percentage of the stage that is crafted. */
const REST = 68
const MIN = 4
const MAX = 100

/** The opening plays once per visit, not each time you come back to the page. */
let introPlayed = false

/** Percent per second under which letting go is just letting go, not a throw. */
const THROW = 12

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** Where a throw would come to rest, the way a scroll view decelerates. */
const project = (velocity: number, rate = 0.994) => ((velocity / 1000) * rate) / (1 - rate)

/** Past an end the line follows less and less, instead of stopping dead. */
const rubberband = (value: number) => {
  const past = value < MIN ? value - MIN : 0
  return past ? MIN + (past * 0.4 * MIN) / (MIN - past * 0.4) : Math.min(value, MAX)
}

/**
 * The homepage's opening: this page drawn twice, as an agent would ship it with no guidance and as
 * Deft ships it, with a draggable red line between the two. It loads as the generic one. Then the
 * line crosses it, and what it leaves behind is Deft; scrolling pushes it the rest of the way, over
 * the directory (hero-index.tsx).
 *
 * Everything hangs off one number, `--wipe` (styles/home.css). On phones the line is horizontal
 * and scrolling leaves it alone, since the drag and the scroll would share a direction.
 */
export function HeroWipe() {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  // The hand on the line: how far from it you grabbed, and the last few moves, for the throw.
  const grab = useRef<{ offset: number; trail: Array<{ at: number; time: number }> }>(undefined)
  const settling = useRef<AnimationPlaybackControls>(undefined)
  const goal = useRef(REST)
  const reduceMotion = useReducedMotion() ?? false
  const [intro, setIntro] = useState(!introPlayed)
  const [value, setValue] = useState(REST)

  const rest = useMotionValue(REST)
  const scrubs = useMotionValue(0)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const pushed = useTransform(() => clamp(scrollYProgress.get() * 1.45, 0, 1) * scrubs.get())
  const wipe = useTransform(() => rest.get() + (100 - rest.get()) * pushed.get())

  useMotionValueEvent(rest, 'change', (at) => setValue(Math.round(clamp(at, MIN, MAX))))

  useEffect(() => {
    introPlayed = true
    const wide = window.matchMedia('(min-width: 48rem)')
    const sync = () => scrubs.set(wide.matches ? 1 : 0)
    sync()
    wide.addEventListener('change', sync)
    return () => wide.removeEventListener('change', sync)
  }, [scrubs])

  /** Take the line from wherever it is on screen, even halfway through the opening. */
  const take = () => {
    settling.current?.stop()
    if (!intro || !stage.current) return
    const shown = Number(getComputedStyle(stage.current).getPropertyValue('--wipe'))
    if (Number.isFinite(shown)) rest.set(clamp(shown, MIN, MAX))
    setIntro(false)
  }

  const settle = (to: number, velocity = 0) => {
    const target = clamp(to, MIN, MAX)
    goal.current = target
    if (reduceMotion) return rest.set(target)
    settling.current = animate(rest, target, {
      type: 'spring',
      velocity,
      duration: 0.55,
      bounce: Math.abs(velocity) > THROW ? 0.16 : 0,
    })
  }

  /** The pointer's place on the stage, as a percentage along the way the line travels. */
  const along = (event: PointerEvent<HTMLElement>) => {
    const box = stage.current!.getBoundingClientRect()
    return window.matchMedia('(min-width: 48rem)').matches
      ? ((event.clientX - box.left) / box.width) * 100
      : ((event.clientY - box.top) / box.height) * 100
  }

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    take()
    grab.current = { offset: along(event) - wipe.get(), trail: [] }
  }
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!grab.current) return
    const at = along(event) - grab.current.offset
    // Scrolling may already have pushed the line some of the way: undo that share, so the line
    // stays under the hand.
    const share = Math.min(pushed.get(), 0.98)
    const next = rubberband((at - 100 * share) / (1 - share))
    rest.set(next)
    grab.current.trail = [...grab.current.trail, { at: next, time: event.timeStamp }].slice(-5)
  }
  const onPointerUp = () => {
    const trail = grab.current?.trail
    grab.current = undefined
    const [first, last] = [trail?.[0], trail?.at(-1)]
    if (!first || !last) return
    const velocity =
      last.time > first.time ? ((last.at - first.at) / (last.time - first.time)) * 1000 : 0
    settle(rest.get() + (Math.abs(velocity) > THROW ? project(velocity) : 0), velocity)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -4, ArrowUp: -4, ArrowRight: 4, ArrowDown: 4 }[event.key]
    // From where it is headed, so quick presses add up.
    const to = step ? goal.current + step : { Home: MIN, End: MAX }[event.key]
    if (to === undefined) return
    event.preventDefault()
    take()
    settle(to)
  }

  return (
    <section ref={section} data-slot="home-hero" aria-labelledby="home-title">
      <motion.div
        ref={stage}
        data-slot="hero-stage"
        data-intro={intro || undefined}
        onAnimationEnd={(event) => {
          if (event.target === stage.current) setIntro(false)
        }}
        style={{ '--wipe': wipe } as MotionStyle}
      >
        <GenericHero />

        <div data-slot="hero-crafted">
          <div className="mx-auto flex h-full max-w-[100rem] flex-col px-(--gutter) pt-8 pb-16 md:pt-[clamp(1.5rem,6svh,5rem)]">
            <h1 id="home-title" data-slot="hero-title">
              <PencilText>
                Teach <br />
                your agent <br />
                good design.
              </PencilText>
            </h1>
            <p className="mt-6 max-w-[30rem] text-[clamp(1.0625rem,1.5vw,1.375rem)] leading-[1.45] text-balance text-muted-foreground md:mt-[clamp(1.75rem,5svh,3.25rem)]">
              A directory of design skills for coding agents, by Anthropic, Figma, Google and
              others.
            </p>
            <HeroActions />
          </div>
          <HeroIndex
            onReveal={() => {
              take()
              settle(MAX)
            }}
          />
        </div>

        <div
          data-slot="hero-line"
          data-parked={value === MAX || undefined}
          role="slider"
          tabIndex={0}
          aria-label="Compare this page with and without skills"
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={value}
          aria-valuetext={`${value}% drawn with skills`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
        >
          <span aria-hidden data-slot="hero-line-label" data-side="with">
            With skills
          </span>
          <span aria-hidden data-slot="hero-line-label" data-side="without">
            Without
          </span>
          <span aria-hidden data-slot="hero-grip">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="m9 6-6 6 6 6M15 6l6 6-6 6" />
            </svg>
          </span>
        </div>
      </motion.div>
    </section>
  )
}
