import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from '@tanstack/react-router'
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from 'motion/react'

import { AuthorAvatar } from '#/components/author-avatar.tsx'
import { BookingCard, RULES } from '#/components/home/booking-card.tsx'
import { InstallCommand } from '#/components/install-command.tsx'
import { useDirectory } from '#/lib/directory.ts'
import { buildInstallCommand } from '#/lib/install-command.ts'

/** One line from each skill, quoted from its SKILL.md, in the order the card gets them. */
const STEPS: Array<{ path: string; name: string; rule: string; result: string }> = [
  {
    path: 'nutlope/hallmark',
    name: 'hallmark',
    rule: 'Never a purple-to-blue gradient, a card inside a card, an emoji as an icon…',
    result: 'The gradients and emoji are gone. Green is the only accent left.',
  },
  {
    path: 'pbakaus/typeset',
    name: 'typeset',
    rule: 'Use the fewest roles and families that make the hierarchy unmistakable.',
    result: 'The restaurant’s name is now the largest text on the form.',
  },
  {
    path: 'jakubkrehel/better-layout',
    name: 'better-layout',
    rule: 'The gap between groups is at least 2× the gap within one…',
    result: 'Date, guests and time are now three separate groups.',
  },
  {
    path: 'addyosmani/accessibility-engineering',
    name: 'accessibility-engineering',
    rule: 'Verify color contrast (4.5:1 text, 3:1 large text, 3:1 UI components).',
    result: 'The times are now dark enough to read and large enough to tap.',
  },
  {
    path: 'emilkowalski/emil-design-eng',
    name: 'emil-design-eng',
    rule: 'Buttons must feel responsive to press.',
    result: 'The buttons now respond when you press them. Try picking a time.',
  },
]

/** The part of each step's scroll the scan takes; the rest holds still so you can look. */
const SWEEP = [0.12, 0.6] as const

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

function useSweep(progress: MotionValue<number>, step: number) {
  return useTransform(progress, (p) =>
    clamp01((p * STEPS.length - step - SWEEP[0]) / (SWEEP[1] - SWEEP[0])),
  )
}

/**
 * The five files from the wall (skill-file.tsx) at work: one form as agents tend to draw it, then
 * five real rules applied to it one after another. All six versions sit on top of each other and
 * the red line scans down between two of them as you scroll, so it runs backwards just as well.
 *
 * The rules are set like the lyrics of a song: the one being applied in full ink, the next ones
 * waiting under it. Every line keeps its place in the list and only slides, by the height of what
 * came before it (`--lift`) plus, below the current one, the room its note takes.
 */
export function FiveRules() {
  const track = useRef<HTMLDivElement>(null)
  const { getSkill, getAuthor } = useDirectory()
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })
  // -1 is the form before any skill.
  const [active, setActive] = useState(-1)
  const [done, setDone] = useState(false)
  // The step whose scan is on or next, for the flag on the line.
  const [scanning, setScanning] = useState(0)
  const lines = useRef<HTMLOListElement>(null)
  const [tops, setTops] = useState<number[]>([])

  useEffect(() => {
    const list = lines.current
    if (!list) return
    const measure = () => setTops([...list.children].map((line) => (line as HTMLElement).offsetTop))
    measure()
    const observer = new ResizeObserver(measure)
    for (const line of list.children) observer.observe(line)
    return () => observer.disconnect()
  }, [])

  const sweeps = [
    useSweep(scrollYProgress, 0),
    useSweep(scrollYProgress, 1),
    useSweep(scrollYProgress, 2),
    useSweep(scrollYProgress, 3),
    useSweep(scrollYProgress, 4),
  ]
  // The scan in progress, or 0 / 1 while the card holds still (the line hides at both ends).
  const line = useTransform(scrollYProgress, (p) => {
    const at = p * STEPS.length
    const step = Math.min(STEPS.length - 1, Math.floor(at))
    return clamp01((at - step - SWEEP[0]) / (SWEEP[1] - SWEEP[0]))
  })
  const lineOpacity = useTransform(line, [0, 0.015, 0.985, 1], [0, 1, 1, 0])

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const at = p * STEPS.length
    // The words change as the line crosses the middle of the form, not before it sets off.
    setActive(Math.min(STEPS.length - 1, Math.floor(at - (SWEEP[0] + SWEEP[1]) / 2)))
    setDone(at >= STEPS.length - 1 + SWEEP[1])
    setScanning(Math.min(STEPS.length - 1, Math.floor(at)))
  })

  const applied = active >= 0 ? getSkill(STEPS[active].path) : undefined
  const place = (index: number) => ({
    'data-state': index === active ? 'active' : index < active ? 'past' : 'next',
    'data-ahead': index > active ? Math.min(index - active, 3) : undefined,
  })

  return (
    <section data-slot="home-rules" aria-labelledby="rules-title">
      <h2 id="rules-title" className="sr-only">
        Five skills applied to one booking form
      </h2>
      <div ref={track} data-slot="rules-track">
        <div data-slot="rules-stage">
          <div data-slot="rules-side">
            <ol
              ref={lines}
              data-slot="rules-steps"
              style={
                tops.length > 0
                  ? ({ '--lift': `${tops[active + 1]}px` } as CSSProperties)
                  : undefined
              }
            >
              <li {...place(-1)}>
                <h3 data-slot="rule-quote" data-plain>
                  No skill.
                </h3>
                <div data-slot="rule-note">
                  <p data-slot="rule-result">A booking form the way agents tend to build one.</p>
                </div>
              </li>
              {STEPS.map((step, index) => {
                const skill = getSkill(step.path)
                const author = getAuthor(step.path.split('/')[0])
                return (
                  <li
                    key={step.path}
                    {...place(index)}
                    aria-current={index === active ? 'step' : undefined}
                  >
                    <h3 data-slot="rule-quote">“{step.rule}”</h3>
                    <div data-slot="rule-note">
                      <p data-slot="rule-result">{step.result}</p>
                      <p data-slot="rule-credit">
                        {author && <AuthorAvatar author={author} size="base" />}
                        <span>
                          {skill ? (
                            <Link
                              to="/skills/$"
                              params={{ _splat: skill.pathSlug }}
                              tabIndex={index === active ? undefined : -1}
                            >
                              {step.name}
                            </Link>
                          ) : (
                            step.name
                          )}{' '}
                          by {author?.name ?? step.path.split('/')[0]}
                        </span>
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
            <div data-slot="rules-install" data-shown={applied ? '' : undefined} inert={!applied}>
              <InstallCommand
                command={buildInstallCommand(
                  applied ?? { user: 'nutlope', repo: 'hallmark', name: 'hallmark' },
                )}
                copyLabel={`Copy the command that installs ${applied?.name ?? 'the skill'}`}
              />
            </div>
          </div>

          <motion.div
            data-slot="rules-panel"
            style={
              {
                '--line': line,
                '--line-opacity': lineOpacity,
              } as unknown as MotionStyle
            }
          >
            <div data-slot="rules-layer" data-rule="none" aria-hidden inert>
              <BookingCard applied={0} />
            </div>
            {RULES.map((rule, index) => {
              const last = index === RULES.length - 1
              return (
                <motion.div
                  key={rule}
                  data-slot="rules-layer"
                  data-rule={rule}
                  data-holding={index === active || undefined}
                  aria-hidden={!last || !done || undefined}
                  inert={!last || !done}
                  style={{ '--sweep': sweeps[index] } as MotionStyle}
                >
                  <BookingCard applied={index + 1} live={last && done} />
                </motion.div>
              )
            })}
            <span aria-hidden data-slot="rules-line">
              <b>{STEPS[scanning].name}</b>
            </span>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
