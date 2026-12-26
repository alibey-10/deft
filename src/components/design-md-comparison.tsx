import { useEffect, useReducer, useRef, useState } from 'react'
import { FileRemoveIcon, FileAddIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { cn } from 'cn'

import { PenStroke } from '#/components/pen-stroke.tsx'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '#/components/ui/carousel.tsx'
import { VesperBackdrop, VesperScreen, vesperScreens } from '#/components/vesper-screen.tsx'
import { allRules, initialScan, isInFile, reduceScan, type Rule } from '#/lib/design-md-scan.ts'

/** The four lines. Each is corrected by the rule at the same place in the file. */
const lines = [
  { start: 'Your agent', without: 'guesses.', with: 'knows the rules.' },
  { start: 'You', without: 'repeat yourself every chat.', with: 'write it down once.' },
  { start: 'Every screen', without: 'picks its own blue.', with: 'starts from yours.' },
  { start: 'Your app gets the', without: 'default look.', with: 'look you chose.' },
]

/** The example DESIGN.md. `on` and `off` say what the screen does, for those who can't see it. */
const file: Record<Rule, { name: string; text: string; on: string; off: string }> = {
  layout: {
    name: 'Layout',
    text: 'Show the trip as one line and the beds as a map.',
    on: 'everything lines up',
    off: 'everything sits in mismatched boxes',
  },
  type: {
    name: 'Type',
    text: 'One font. Departure and arrival times are largest.',
    on: 'one font',
    off: 'a different font in every box',
  },
  color: {
    name: 'Color',
    text: 'Night blue. Yellow is only for your bed.',
    on: 'night blue with one yellow',
    off: 'purple gradients and clashing blues',
  },
  voice: {
    name: 'Voice',
    text: 'Say what it is. No emoji, no hype.',
    on: 'plain words',
    off: 'emoji and sales talk',
  },
}

/** Before the first pass, once the screen is in view, and between two passes. */
const OPENING_PAUSE_MS = 1100
const SCAN_PAUSE_MS = 700

/** With reduced motion the next screen is simply there. */
const carouselOptions = {
  breakpoints: { '(prefers-reduced-motion: reduce)': { duration: 0 } },
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * What a DESIGN.md changes, as one full-width scene. The headline and four lines are corrected in
 * red pen: striking "out" turns "Without" into "With", then each line trades its ending. A small
 * DESIGN.md goes into an app an agent made without one, and for each of its rules the red line
 * sweeps the whole scene, screen and backdrop together. It plays once when it's in view, and waits
 * for the button with reduced motion. The file can be taken away, or one rule crossed out, and the
 * stops under the screen lead to the other two.
 */
export function DesignMdComparison() {
  const [state, dispatch] = useReducer(reduceScan, initialScan)
  /** The changes a visitor makes are read out. The scene playing by itself isn't. */
  const [used, setUsed] = useState(false)
  const [carousel, setCarousel] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  const scene = useRef<HTMLElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const stops = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  // A file with every rule crossed out is no file.
  const hasFile = allRules.some((rule) => isInFile(state, rule))
  const untouched = state.scan === 0

  useEffect(() => {
    if (!untouched || !screen.current || reducedMotion()) return
    let timer: number | undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer)
        if (entry.intersectionRatio >= 0.5) {
          timer = window.setTimeout(() => dispatch({ type: 'add' }), OPENING_PAUSE_MS)
        }
      },
      { threshold: 0.5 },
    )
    observer.observe(screen.current)
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
    }
  }, [untouched])

  // The line crosses the scene in one go, so the screen has to know how far down it starts.
  useEffect(() => {
    if (!scene.current || !screen.current) return
    const [outer, inner] = [scene.current, screen.current]
    const observer = new ResizeObserver(() => {
      const box = outer.getBoundingClientRect()
      outer.style.setProperty('--scene-height', `${box.height}px`)
      inner.style.setProperty('--top', `${inner.getBoundingClientRect().top - box.top}px`)
    })
    observer.observe(outer)
    observer.observe(inner)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!carousel) return
    const onSelect = () => setCurrent(carousel.selectedScrollSnap())
    // The little train follows the slides, under a finger too: 0 is the first stop, 1 the second.
    const onScroll = () => {
      const at = carousel.scrollProgress() * (vesperScreens.length - 1)
      stops.current?.style.setProperty('--at', at.toFixed(3))
      stops.current?.style.setProperty('--between', (2 * Math.abs(at - Math.round(at))).toFixed(3))
    }
    carousel.on('select', onSelect).on('scroll', onScroll).on('reInit', onScroll)
    return () => {
      carousel.off('select', onSelect).off('scroll', onScroll).off('reInit', onScroll)
    }
  }, [carousel])

  useEffect(() => {
    if (state.moving || state.queue.length === 0) return
    const timer = window.setTimeout(() => dispatch({ type: 'next' }), SCAN_PAUSE_MS)
    return () => window.clearTimeout(timer)
  }, [state.moving, state.queue])

  // Crossing out the last rule takes the sheet away, and the focus would go with it.
  useEffect(() => {
    if (!hasFile && sheet.current?.contains(document.activeElement)) {
      toggle.current?.focus({ preventScroll: true })
    }
  }, [hasFile])

  const settled = !state.moving && state.queue.length === 0
  const looks = allRules.map((rule) => file[rule][state.to.includes(rule) ? 'on' : 'off'])

  return (
    <section
      ref={scene}
      aria-label="With and without a DESIGN.md"
      data-slot="redlined"
      // Two names for one animation, so that every scan starts it again.
      data-scan={untouched ? undefined : state.scan % 2 ? 'odd' : 'even'}
      onAnimationEnd={(event) =>
        event.target === event.currentTarget && dispatch({ type: 'arrived' })
      }
      className="relative isolate overflow-clip px-4 text-white lg:px-6"
    >
      <div aria-hidden className="absolute inset-0 -z-10">
        <div data-slot="scan-before" className="absolute inset-0">
          <VesperBackdrop rules={state.from} />
        </div>
        <div data-slot="scan-result" className="absolute inset-0">
          <VesperBackdrop rules={state.to} />
        </div>
      </div>

      <div className="mx-auto max-w-7xl pt-8 pb-24 lg:pt-7 lg:pb-20">
        <p aria-hidden data-slot="scene-title" data-corrected={hasFile}>
          With
          <span data-slot="cut">
            out
            <PenStroke text="out" seed={0} />
          </span>{' '}
          a DESIGN.md
        </p>

        <div className="mt-6 grid gap-x-10 gap-y-7 lg:mt-6 lg:grid-cols-[25rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] xl:grid-cols-[29rem_minmax(0,1fr)] xl:gap-x-14">
          <ul className="flex flex-col gap-1.5 font-medium tracking-[-0.015em] sm:text-lg xl:text-xl">
            {lines.map((line, i) => (
              <li key={line.start} data-corrected={state.to.includes(allRules[i])}>
                <span className="sr-only">
                  {`Without a DESIGN.md: ${line.start} ${line.without} With a DESIGN.md: ${line.start} ${line.with}`}
                </span>
                <span aria-hidden>
                  {line.start}{' '}
                  <span data-slot="cut">
                    {line.without}
                    <PenStroke text={line.without} seed={i * 4} />
                  </span>{' '}
                  <span data-slot="written">{line.with}</span>
                </span>
              </li>
            ))}
          </ul>

          {/* The sheet fills the column, so the button ends level with the screen, above its stops. */}
          <div className="flex flex-col items-start gap-4 lg:col-start-1 lg:row-start-2 lg:pb-14">
            <div className="relative w-full lg:grow">
              <p
                className={cn(
                  'absolute inset-0 grid place-items-center rounded-lg border border-dashed border-white/50 text-[0.8125rem]',
                  hasFile && 'invisible',
                )}
              >
                No DESIGN.md in this example
              </p>
              <div
                ref={sheet}
                data-slot="example-file"
                data-in={hasFile}
                className="relative flex h-full flex-col"
              >
                <p className="flex items-baseline justify-between border-b px-4 py-2 text-[0.8125rem] sm:px-5 sm:py-3.5">
                  <span className="font-mono">DESIGN.md</span>
                  <span className="text-muted-foreground">Tap a rule to cross it out</span>
                </p>
                <ul className="flex grow flex-col p-1.5 sm:p-2">
                  {allRules.map((rule) => {
                    const { name, text } = file[rule]
                    const inFile = isInFile(state, rule)
                    const applied = state.to.includes(rule)
                    return (
                      <li key={rule} className="grow">
                        <button
                          type="button"
                          aria-pressed={inFile}
                          data-slot="file-rule"
                          data-state={!inFile ? 'crossed' : applied ? 'applied' : 'waiting'}
                          onClick={() => {
                            setUsed(true)
                            dispatch({ type: 'toggle', rule, still: reducedMotion() })
                          }}
                          className="grid h-full w-full grid-cols-[3.75rem_minmax(0,1fr)] content-center rounded-sm px-2.5 py-1.5 text-left text-[0.8125rem] leading-snug sm:grid-cols-[4.75rem_minmax(0,1fr)] sm:px-3 sm:py-2.5 sm:text-[0.9375rem] lg:max-xl:text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                        >
                          <span className="font-medium">{name}</span>
                          <span className="text-balance text-reading">{text}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
            <button
              ref={toggle}
              type="button"
              data-slot="file-toggle"
              onClick={() => {
                setUsed(true)
                dispatch({ type: hasFile ? 'remove' : 'add', still: reducedMotion() })
              }}
            >
              <HugeiconsIcon icon={hasFile ? FileRemoveIcon : FileAddIcon} strokeWidth={2} />
              {hasFile ? 'Remove the DESIGN.md' : 'Add the DESIGN.md'}
            </button>
          </div>

          <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <Carousel aria-label="Example screens" opts={carouselOptions} setApi={setCarousel}>
              <div ref={screen} aria-hidden data-slot="scanned">
                <CarouselContent>
                  {vesperScreens.map((name) => (
                    <CarouselItem key={name}>
                      <div data-slot="scan-stage">
                        <div data-slot="scan-before">
                          <VesperScreen name={name} rules={state.from} />
                        </div>
                        <div data-slot="scan-result">
                          <VesperScreen name={name} rules={state.to} />
                        </div>
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </div>
              <div ref={stops} data-slot="screen-stops">
                <span aria-hidden data-part="train">
                  <i />
                  <i />
                  <i />
                </span>
                {vesperScreens.map((name, i) => (
                  <button
                    key={name}
                    type="button"
                    aria-current={i === current}
                    onClick={() => {
                      setUsed(true)
                      carousel?.scrollTo(i)
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </Carousel>
          </div>
        </div>
      </div>

      <p role="status" className="sr-only">
        {used && settled && `${vesperScreens[current]} screen: ${looks.join(', ')}.`}
      </p>

      <span aria-hidden data-slot="scan-line">
        {state.rule && <b>{file[state.rule].name}</b>}
      </span>
    </section>
  )
}
