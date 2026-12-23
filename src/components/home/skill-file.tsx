import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'

import { AuthorAvatar } from '#/components/author-avatar.tsx'
import { useDirectory } from '#/lib/directory.ts'
import { formatSkillSummary } from '#/lib/skill-summary.ts'

/**
 * The wall, row by row. The sentence has the cell in the middle, and the five that go on to fix
 * the booking form (five-rules.tsx) are marked with their turn, in a ring around it.
 */
const WALL: Array<string | { path: string; pick: number } | null> = [
  'googlechrome/modern-web-guidance',
  'shadcn-ui/shadcn',
  { path: 'nutlope/hallmark', pick: 1 },
  'anthropics/frontend-design',
  { path: 'pbakaus/typeset', pick: 2 },
  'greensock/gsap-scrolltrigger',
  'zeke/swiss-design',

  'expo/expo-ui',
  { path: 'jakubkrehel/better-layout', pick: 3 },
  'emilkowalski/apple-design',
  null,
  'cursor/unslop',
  { path: 'addyosmani/accessibility-engineering', pick: 4 },
  'mengto/landing-page',

  'heygen-com/cut-the-curve',
  'pbakaus/colorize',
  'figma/figma-use',
  { path: 'emilkowalski/emil-design-eng', pick: 5 },
  'jakubkrehel/better-typography',
  'remotion-dev/remotion-best-practices',
  'justinwetch/apple-hig',
]

/** The parts of the scroll that pull back, then mark the five. */
const PULL = [0.06, 0.66] as const
const PICK = [0.7, 0.9] as const
const PICKS = 5

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
/** Leaves gently and arrives gently: the zoom itself is already even (see `place`). */
const ease = (t: number) => t * t * (3 - 2 * t)

/**
 * What a skill is. One sentence fills the screen; scrolling pulls back, and it turns out to be
 * written on a file, on a wall of them. Then the red pen picks out the five the next section uses.
 *
 * The sentence is real text at full size, shrunk onto its sheet, rather than small text blown up,
 * so it is sharp at both ends. Both move about one point by one amount, which is what makes them
 * read as a single thing seen from further and further away.
 */
export function SkillFile() {
  const { getSkill, getAuthor } = useDirectory()
  const reduceMotion = useReducedMotion() ?? false
  const section = useRef<HTMLElement>(null)
  const wall = useRef<HTMLUListElement>(null)
  const slot = useRef<HTMLDivElement>(null)
  const sentence = useRef<HTMLHeadingElement>(null)
  const measured = useRef<{ from: [number, number]; to: [number, number]; ratio: number }>(
    undefined,
  )
  const [picked, setPicked] = useState(0)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })

  const place = useCallback((progress: number) => {
    const at = measured.current
    if (!at || !wall.current || !sentence.current) return
    const pulled = ease(clamp01((progress - PULL[0]) / (PULL[1] - PULL[0])))
    // Each step back shrinks things by the same share, so the camera moves at an even speed.
    const zoom = at.ratio ** (1 - pulled)
    const left = at.ratio === 1 ? 0 : (zoom - 1) / (at.ratio - 1)
    const x = at.to[0] + (at.from[0] - at.to[0]) * left
    const y = at.to[1] + (at.from[1] - at.to[1]) * left
    wall.current.style.transform = `translate(${x - at.to[0]}px, ${y - at.to[1]}px) scale(${zoom})`
    wall.current.style.setProperty('--pulled', String(clamp01(pulled * 10)))
    wall.current.style.setProperty('--settled', String(clamp01((pulled - 0.8) * 5)))
    sentence.current.style.transform = `translate(${x - at.from[0]}px, ${y - at.from[1]}px) scale(${zoom / at.ratio})`
  }, [])

  const sync = useCallback(
    (progress: number) => {
      const p = reduceMotion ? 1 : progress
      place(p)
      setPicked(Math.ceil(clamp01((p - PICK[0]) / (PICK[1] - PICK[0])) * PICKS))
    },
    [place, reduceMotion],
  )

  useBrowserLayoutEffect(() => {
    const measure = () => {
      if (!wall.current || !slot.current || !sentence.current) return
      const ratio = sentence.current.offsetWidth / slot.current.offsetWidth
      // Height first: the slot is centered on its sheet, so its place depends on it.
      slot.current.style.height = `${sentence.current.offsetHeight / ratio}px`
      // Offsets ignore transforms, so this is right wherever the zoom happens to be.
      const sheet = slot.current.offsetParent as HTMLElement
      const inWall = [
        sheet.offsetLeft + slot.current.offsetLeft,
        sheet.offsetTop + slot.current.offsetTop,
      ]
      measured.current = {
        from: [sentence.current.offsetLeft, sentence.current.offsetTop],
        to: [wall.current.offsetLeft + inWall[0], wall.current.offsetTop + inWall[1]],
        ratio,
      }
      wall.current.style.transformOrigin = `${inWall[0]}px ${inWall[1]}px`
      wall.current.dataset.ready = ''
      sync(scrollYProgress.get())
    }
    measure()
    const observer = new ResizeObserver(measure)
    if (sentence.current) observer.observe(sentence.current)
    if (wall.current) observer.observe(wall.current)
    return () => observer.disconnect()
  }, [scrollYProgress, sync])

  useMotionValueEvent(scrollYProgress, 'change', sync)

  return (
    <section ref={section} data-slot="home-file" aria-labelledby="file-title">
      <div data-slot="file-stage" data-picking={picked > 0 || undefined}>
        {/* A picture of the directory. The same skills are linked in the hero, the rules and the list. */}
        <ul ref={wall} data-slot="file-wall" aria-hidden>
          {WALL.map((entry) => {
            if (!entry) {
              return (
                <li key="sentence" data-slot="file-sheet" data-center>
                  <span data-part="file">SKILL.md</span>
                  <div ref={slot} data-part="slot" />
                  <p>Five skills are about to fix one booking form.</p>
                </li>
              )
            }
            const { path, pick } = typeof entry === 'string' ? { path: entry, pick: 0 } : entry
            const skill = getSkill(path)
            const author = skill && getAuthor(skill.sourceKey)
            return (
              <li
                key={path}
                data-slot="file-sheet"
                data-pick={pick || undefined}
                data-picked={(pick > 0 && pick <= picked) || undefined}
              >
                {skill && (
                  <Link to="/skills/$" params={{ _splat: skill.pathSlug }} tabIndex={-1}>
                    <span data-part="file">SKILL.md</span>
                    <span data-part="matter">
                      <span>---</span>
                      <span>
                        name: <b>{skill.name}</b>
                      </span>
                      <span>description: {formatSkillSummary(skill.description)}</span>
                    </span>
                    <span data-part="author">
                      {author && <AuthorAvatar author={author} size="sm" />}
                      {author?.name ?? skill.user}
                    </span>
                  </Link>
                )}
              </li>
            )
          })}
        </ul>
        <h2 ref={sentence} id="file-title" data-slot="home-statement" data-size="large">
          A skill is a file of rules your agent reads before it builds.
        </h2>
      </div>
    </section>
  )
}
