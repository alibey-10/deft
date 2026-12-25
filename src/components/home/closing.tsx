import { useEffect, useRef, useState, type FormEvent, type RefObject } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { useInView, useReducedMotion } from 'motion/react'

import { DeftLogo } from '#/components/site-header.tsx'
import { uiTools } from '#/data/ui-tools.ts'

const links = [
  { to: '/skills', label: 'Design Skills' },
  { to: '/topics', label: 'Topics' },
  { to: '/authors', label: 'Authors' },
  { to: '/ask', label: 'Ask Deft' },
  { to: '/docs/mcp', label: 'MCP' },
] as const

/** Things people build, one at a time in the empty field. Each needs a different kind of help. */
const EXAMPLES = [
  'A checkout form that works on phones',
  'A dashboard my CFO will actually read',
  'A drawer that closes when I flick it',
  'A date picker for screen readers',
  'A 3D globe that loads before I retire',
  'A dark mode that isn’t just inverted',
]
const TYPE = 38
const ERASE = 14
const HOLD = 2600

/** Types each example in turn while `playing`, and finishes the current one when that stops. */
function useTypedExample(playing: boolean) {
  const [index, setIndex] = useState(0)
  const [length, setLength] = useState(EXAMPLES[0].length)
  const [erasing, setErasing] = useState(false)
  const example = EXAMPLES[index]

  useEffect(() => {
    if (!playing) return
    const full = length === example.length
    const step = () => {
      if (!erasing) return full ? setErasing(true) : setLength(length + 1)
      if (length > 0) return setLength(length - 1)
      setErasing(false)
      setIndex((index + 1) % EXAMPLES.length)
    }
    const timer = setTimeout(step, erasing ? ERASE : full ? HOLD : TYPE)
    return () => clearTimeout(timer)
  }, [playing, example, index, length, erasing])

  return playing ? example.slice(0, length) : example
}

/** How far through the pinned scroll the red has opened all the way (matches styles/home.css). */
const OPEN_AT = 0.78

/**
 * The red line's last job. The question is set twice, in ink on paper and in white on red, and the
 * line opens through the words until the page is red. Asking goes to /ask.
 *
 * The pinning is CSS only (styles/home.css). Without it (reduced motion, short screens, older
 * browsers) this is simply the red version.
 */
export function Closing() {
  const navigate = useNavigate()
  const section = useRef<HTMLElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const opened = useRef(false)
  const [draft, setDraft] = useState('')
  const [focused, setFocused] = useState(false)
  const inView = useInView(section, { amount: 0.3 })
  const reduceMotion = useReducedMotion() ?? false
  const example = useTypedExample(inView && !focused && !draft && !reduceMotion)

  // Once the red is open the header joins it, by an attribute it reads in styles/home.css.
  useEffect(() => {
    const root = document.documentElement
    let frame = 0
    const update = () => {
      frame = 0
      const box = section.current?.getBoundingClientRect()
      if (!box) return
      const room = box.height - window.innerHeight
      const pinned = room > window.innerHeight * 0.5
      opened.current = pinned
        ? -box.top / room >= OPEN_AT
        : box.top <= (document.querySelector('[data-slot=site-header]')?.clientHeight ?? 0) + 2
      root.toggleAttribute('data-home-field', opened.current)
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
      root.removeAttribute('data-home-field')
    }
  }, [])

  /** The real field may still be under the paper: open the red the rest of the way to reach it. */
  const open = () => {
    if (!opened.current) section.current?.scrollIntoView({ block: 'end' })
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const q = draft.trim()
    void navigate({ to: '/ask', search: q ? { q } : {} })
  }

  return (
    <section ref={section} data-slot="home-close" aria-labelledby="close-title">
      <div
        data-slot="close-stage"
        onClick={(event) => {
          // Only the inert paper copy lets a click through to here.
          if (event.target !== event.currentTarget) return
          open()
          input.current?.focus({ preventScroll: true })
        }}
      >
        <div data-slot="close-layer" data-tone="paper" aria-hidden inert>
          <Question draft={draft} example={example} />
        </div>
        <div data-slot="close-layer" data-tone="field" onFocus={open}>
          <Question
            draft={draft}
            example={example}
            onDraft={setDraft}
            onFocused={setFocused}
            onSubmit={onSubmit}
            input={input}
          />
        </div>
      </div>
    </section>
  )
}

/** The question, its field and the footer. Without `onDraft` it is the lookalike underneath. */
function Question({
  draft,
  example,
  onDraft,
  onFocused,
  onSubmit,
  input,
}: {
  draft: string
  example: string
  onDraft?: (draft: string) => void
  onFocused?: (focused: boolean) => void
  onSubmit?: (event: FormEvent) => void
  input?: RefObject<HTMLInputElement | null>
}) {
  const id = onDraft ? 'close' : 'close-paper'
  return (
    <div className="mx-auto flex h-full w-full max-w-[100rem] flex-col justify-between gap-10 px-(--gutter) pt-[clamp(5rem,15svh,9rem)] pb-8">
      <form onSubmit={onSubmit} className="flex flex-col gap-[clamp(2rem,7svh,4.5rem)]">
        <h2 id={`${id}-title`} data-slot="home-statement" data-size="line">
          <label htmlFor={`${id}-ask`}>So, what are you building?</label>
        </h2>
        <div className="flex flex-col gap-4">
          <div data-slot="close-ask">
            <input
              ref={input}
              id={`${id}-ask`}
              name="q"
              value={draft}
              readOnly={!onDraft}
              onChange={(event) => onDraft?.(event.target.value)}
              autoComplete="off"
              enterKeyHint="go"
              placeholder={example}
              onFocus={() => onFocused?.(true)}
              onBlur={() => onFocused?.(false)}
            />
            <button
              type="submit"
              data-slot="close-submit"
              className="h-12 shrink-0 rounded-lg px-5 text-base font-medium"
            >
              Ask Deft
            </button>
          </div>
          <p className="text-[1.0625rem] text-balance">
            One sentence is enough. Deft suggests the skills that fit.
          </p>
        </div>
      </form>

      <footer className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <DeftLogo className="h-[clamp(3.5rem,9vw,8rem)] w-auto self-start" />
        <div className="flex flex-col gap-4 text-[0.9375rem] sm:text-[1.0625rem] md:items-end">
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-3">
              {links.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} data-slot="close-link">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href="https://github.com/alibey-10/deft"
                  target="_blank"
                  rel="noreferrer"
                  data-slot="close-link"
                >
                  GitHub
                </a>
              </li>
            </ul>
          </nav>
          <div className="flex flex-wrap gap-x-4 gap-y-3 sm:gap-x-6">
            <p id={`${id}-tools`} className="font-medium">
              UI Tools
            </p>
            <ul
              aria-labelledby={`${id}-tools`}
              className="flex flex-wrap gap-x-4 gap-y-3 sm:gap-x-6"
            >
              {uiTools.map((tool) => (
                <li key={tool.href}>
                  <a href={tool.href} target="_blank" rel="noreferrer" data-slot="close-link">
                    {tool.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </footer>
    </div>
  )
}
