import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { flushSync } from 'react-dom'
import { cn } from 'cn'
import { Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft02Icon,
  ArrowRight02Icon,
  ArrowUpRight01Icon,
  Maximize01Icon,
  StarIcon,
  VolumeHighIcon,
  VolumeMute02Icon,
} from '@hugeicons/core-free-icons'
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
} from 'motion/react'

import { AuthorAvatar } from '#/components/author-avatar.tsx'
import { lightboxControl, PreviewLightbox } from '#/components/preview-lightbox.tsx'
import { SPRING_LAYOUT } from '#/lib/ease.ts'
import { useDirectory, type Author } from '#/lib/directory.ts'

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

/**
 * The editor's picks, in order. Each has a short muted loop for its card
 * (`public/picks/<video>.mp4`) and the full clip for the lightbox (`<video>-full.mp4`), each with
 * a first-frame `.jpg` poster; `ratio` is the full clip's width / height. The note is the
 * one line on what the skill does, shown in the lightbox. A pick that isn't in the directory yet
 * links out instead, via `external`.
 */
const PICKS: Array<{
  path: string
  note: string
  video: string
  ratio: number
  audio: boolean
  external?: { name: string; author: string; href: string }
}> = [
  {
    path: 'nutlope/hallmark',
    note: 'Designs websites and pages without the usual AI look.',
    video: 'hallmark',
    ratio: 16 / 9,
    audio: true,
  },
  {
    path: 'jakubantalik/libraries-dev',
    note: 'Shows agents where to use effects from UI libraries.',
    video: 'libraries-dev',
    ratio: 1280 / 964,
    audio: true,
    external: {
      name: 'libraries-dev',
      author: 'jakubantalik',
      href: 'https://x.com/Jakubantalik/status/2103145432390262954',
    },
  },
  {
    path: 'leonxlnx/taste-skill',
    note: 'Frontend rules for avoiding a generic AI look.',
    video: 'taste-skill',
    ratio: 16 / 9,
    audio: true,
  },
  {
    path: 'emilkowalski/ui-research',
    note: 'Researches how real products solve a UI problem.',
    video: 'ui-research',
    ratio: 16 / 10,
    audio: false,
  },
  {
    path: 'benjitaylor/stageshow',
    note: 'Builds mock product UI, as stills or animated demos.',
    video: 'stageshow',
    ratio: 1280 / 894,
    audio: false,
  },
  {
    path: 'pasqualevitiello/plotter',
    note: 'Draws blueprint-style illustrations as editable SVG.',
    video: 'plotter',
    ratio: 1280 / 822,
    audio: false,
  },
]

type Pick = {
  key: string
  name: string
  note: string
  video: string
  ratio: number
  audio: boolean
  author?: Author
  user: string
  stars?: { count: number; repo: string }
  link: { skill: string } | { href: string }
}

function usePicks(): Pick[] {
  const { getSkill, getAuthor } = useDirectory()
  return PICKS.flatMap(({ path, note, video, ratio, audio, external }): Pick[] => {
    const skill = getSkill(path)
    if (skill) {
      return [
        {
          key: path,
          name: skill.name,
          note,
          video,
          ratio,
          audio,
          author: getAuthor(skill.sourceKey),
          user: skill.user,
          stars:
            skill.stars === undefined
              ? undefined
              : { count: skill.stars, repo: `${skill.user}/${skill.repo}` },
          link: { skill: skill.pathSlug },
        },
      ]
    }
    if (!external) return []
    return [
      {
        key: path,
        name: external.name,
        note,
        video,
        ratio,
        audio,
        author: getAuthor(external.author),
        user: external.author,
        link: { href: external.href },
      },
    ]
  })
}

/**
 * Whether the deck may play video: on screen, in a visible tab, and not asked to save data or
 * motion (`allowed`). Off screen (including below `90rem`, where the aside is hidden) nothing plays or loads.
 */
function usePlayback(target: React.RefObject<HTMLElement | null>, reduceMotion: boolean) {
  const [inView, setInView] = useState(false)
  const [tabVisible, setTabVisible] = useState(true)
  const [saveData, setSaveData] = useState(false)
  useEffect(() => {
    const node = target.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry?.isIntersecting ?? false),
    )
    observer.observe(node)
    const onVisibility = () => setTabVisible(document.visibilityState === 'visible')
    onVisibility()
    document.addEventListener('visibilitychange', onVisibility)
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    setSaveData(connection?.saveData ?? false)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [target])
  const allowed = !saveData && !reduceMotion
  return { allowed, canPlay: allowed && inView && tabVisible }
}

/** The stack's feel. */
const DECK = {
  /** px each card behind sits below the one in front. */
  offset: 9,
  /** How much smaller each card behind is. */
  scaleStep: 0.055,
  /** Cards visible in the stack, including the front one. */
  visible: 3,
  /** Degrees the front card leans at a full drag. */
  tilt: 6,
  /** px of drag past which a release throws the card. */
  throwDistance: 80,
  /** Extra px between cards while the pointer is over the deck. */
  hoverSpread: 5,
} as const

/** px the front card travels to leave, and the drag distance at which the stack has fully moved up. */
const EXIT_X = 340
const LIFT_AT = 150
const SETTLE = { type: 'spring', stiffness: 420, damping: 36 } as const
/** A button or key press: the card starts from rest, so it eases in. */
const LEAVE = { duration: 0.26, ease: [0.32, 0, 0.67, 0] } as const
/** Previous: the card comes back in from the side it left by and settles. */
const ENTER = { duration: 0.34, ease: [0.2, 0, 0, 1] } as const
/** Seconds from one turn to the next while the deck turns by itself: how long the bar takes to reach. */
const CYCLE = 7
/** The deck turning by itself. Linear, because each part of it below has its own easing. */
const TURN = { duration: 1, ease: 'linear' } as const
/** The reader reaches for the deck partway through a turn: get to the nearer card before they arrive. */
const TURN_SETTLE = { duration: 0.18, ease: [0.2, 0, 0, 1] } as const
/** px of a dot, and from one dot to the next. Must match the dots' `w-1.5` and `px-1`. */
const DOT = 6
const DOT_STEP = 14
/** The bar moving to another dot: the end facing it goes first and the other catches up. */
const BAR_LEAD = { duration: 0.28, ease: [0.2, 0, 0, 1] } as const
const BAR_TRAIL = { duration: 0.55, ease: [0.2, 0, 0, 1] } as const
/** The slowest a thrown card leaves at (px/s), so a card held still and let go still goes cleanly. */
const THROW_MIN_SPEED = 700
/** How hard a thrown card speeds up once released (px/s²): a toss, not a constant slide. */
const THROW_ACCELERATION = 2600

/**
 * Carries a thrown card off from the exact moment of release at the hand's speed. Motion's
 * `animate` would start a frame late and from zero elapsed time, so the card would pause for a
 * frame and then surge; this integrates from the pointerup's own timestamp, which shares the
 * clock with `requestAnimationFrame`.
 */
function glide(value: MotionValue<number>, to: number, speed: number, releasedAt: number) {
  value.stop()
  return new Promise<void>((resolve) => {
    let last = releasedAt
    let v = Math.max(Math.abs(speed), THROW_MIN_SPEED)
    const direction = Math.sign(to - value.get()) || 1
    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0, now - last) / 1000)
      last = now
      v += THROW_ACCELERATION * dt
      const next = value.get() + direction * v * dt
      if ((to - next) * direction <= 0) {
        value.set(to)
        resolve()
      } else {
        value.set(next)
        requestAnimationFrame(step)
      }
    }
    requestAnimationFrame(step)
  })
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/** Progress through the part of a turn from `from` to `to`, with no sudden start or stop. */
const during = (turn: number, from: number, to: number) => {
  const t = clamp01((turn - from) / (to - from))
  return t * t * (3 - 2 * t)
}
/**
 * The parts of a turn. The stack moves up while the front card still covers it, so what follows is
 * a dissolve between two cards in the same place. The old name is gone before the new one shows:
 * two lines of text fading through each other can't be read.
 */
const rise = (turn: number) => during(turn, 0, 0.5)
const dissolve = (turn: number) => during(turn, 0.35, 1)
const textOut = (turn: number) => during(turn, 0.3, 0.62)
const textIn = (turn: number) => during(turn, 0.62, 1)

/** Must match the card's `h-[14.25rem]`: the stage reserves this plus the peek of the cards behind. */
const CARD_HEIGHT = '14.25rem'

/**
 * Where the deck was left. Each listing page mounts its own deck, so without this the pick would
 * jump back to the first on every navigation. Only written in the browser.
 */
const left = { index: 0, stopped: false }

const mediaLayoutId = (key: string) => `editor-pick-media-${key}`

/** The card's name link covers the whole card; the video button sits above it on `z-10`. */
const stretchedLink =
  'outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring/60'

/**
 * The editor's picks as a stack of cards. Drag or flick the front card away (either side) to send
 * it to the back; the stack lifts as you drag, so the card behind is already in place when you let
 * go. Arrows, keys, dots, and a click on the card peeking out behind all move it too.
 *
 * One motion value, the front card's `x`, drives the whole stack: every card's position is its
 * depth minus how far the front card has been dragged, so a throw that completes hands off to the
 * next state without a jump.
 *
 * Left alone it turns by itself. A throw would pull the eye, so there the stack moves up behind the
 * front card, which then dissolves in place (`turn`). The
 * bar over the dots reaches for the next one to show when. Pointing at the deck or focusing it holds it, and
 * using it stops it for good, which is also how a reader turns the movement off.
 */
export function EditorPicks() {
  const picks = usePicks()
  const n = picks.length
  const [index, setIndex] = useState(() => (n > 0 ? left.index % n : 0))
  const reduceMotion = useReducedMotion() ?? false
  const x = useMotionValue(0)
  const spread = useMotionValue(0)
  const turn = useMotionValue(0)
  const lift = useTransform(() => {
    const dragged = clamp01(Math.abs(x.get()) / LIFT_AT)
    return Math.max(dragged, rise(turn.get()))
  })
  const busy = useRef(false)
  // The front pick as of now: handlers that finish a turn first would otherwise read a stale `index`.
  const front = useRef(index)
  const turning = useRef<AnimationPlaybackControls | null>(null)
  // The dots move as a turn starts, with the cards, instead of as a second event after it.
  const [ahead, setAhead] = useState(false)
  // The side each pick last left by (1 right, -1 left), so Previous retraces its exit.
  const exits = useRef(new Map<string, number>())
  const stage = useRef<HTMLDivElement>(null)
  // The pick open in the lightbox, and whether its stage morphs from (and back to) the card. After
  // paging it doesn't: the item on screen is no longer the card it opened from.
  const [viewer, setViewer] = useState<{ index: number; morph: boolean } | null>(null)
  const [muted, setMuted] = useState(true)
  // The card loops pause while the lightbox plays its own copy.
  const playback = usePlayback(stage, reduceMotion)
  const canPlay = playback.canPlay && !viewer
  // Clips wait for the pointer or the keyboard, so the deck doesn't move beside what's being read.
  const [pointed, setPointed] = useState(false)
  const [focused, setFocused] = useState(false)
  const playing = canPlay && (pointed || focused)

  // Hovering or focusing any part of the section, controls included, holds the deck.
  const [over, setOver] = useState(false)
  const [within, setWithin] = useState(false)
  const [stopped, setStopped] = useState(left.stopped)
  // Whether the deck turns by itself at all, and whether it's running or held right now.
  const turns = playback.allowed && !stopped && n > 1
  const auto = turns && canPlay && !over && !within

  const show = (next: number) => {
    front.current = ((next % n) + n) % n
    setIndex(front.current)
    setAhead(false)
  }
  // Commits the new order with `x` and `turn` already where it needs them. Motion recomputes the
  // cards inside the commit, so moving either one after it would paint a frame of the new order at
  // the old position.
  const commit = (next: number, from = 0) => {
    x.jump(from) // jump, not set: also stops the exit tween and drops its velocity
    turn.jump(0)
    flushSync(() => show(next))
  }

  const turnTo = (to: 0 | 1, transition: typeof TURN | typeof TURN_SETTLE) => {
    turning.current?.stop()
    const controls = animate(turn, to, transition)
    turning.current = controls
    setAhead(to === 1)
    void controls.then(() => {
      // Stopped or replaced since: whoever did that owns the deck now.
      if (turning.current !== controls) return
      turning.current = null
      if (to === 1) commit(front.current + 1)
    })
  }

  const settleTurn = useEffectEvent(() => {
    if (!turning.current) return
    // A focused card has to stay in front, or it goes inert and drops the focus.
    const keep = stage.current?.contains(document.activeElement) || turn.get() < 0.5
    turnTo(keep ? 0 : 1, TURN_SETTLE)
  })
  useEffect(() => {
    if (!auto) settleTurn()
  }, [auto])
  useEffect(
    () => () => {
      turning.current?.stop()
      turning.current = null
    },
    [],
  )
  useEffect(() => {
    left.index = index
    left.stopped = stopped
  }, [index, stopped])

  /** The reader is moving the deck: end any turn at the nearer card, and don't start another. */
  const takeOver = () => {
    setStopped(true)
    if (!turning.current) return
    turning.current.stop()
    turning.current = null
    commit(front.current + (turn.get() < 0.5 ? 0 : 1))
  }

  /** `release` is set only by a drag: the card carries on at the hand's speed from that moment. */
  const forward = async (direction = 1, release?: { velocity: number; at: number }) => {
    if (busy.current) return
    takeOver()
    busy.current = true
    exits.current.set(picks[front.current].key, direction)
    if (!reduceMotion) {
      await (release
        ? glide(x, direction * EXIT_X, release.velocity, release.at)
        : animate(x, direction * EXIT_X, LEAVE))
    }
    commit(front.current + 1)
    busy.current = false
  }

  const back = async () => {
    if (busy.current) return
    takeOver()
    busy.current = true
    // A pick that hasn't left yet comes from the right, where the Next button sends cards.
    const side = exits.current.get(picks[(front.current - 1 + n) % n].key) ?? 1
    commit(front.current - 1, reduceMotion ? 0 : side * EXIT_X)
    if (!reduceMotion) await animate(x, 0, ENTER)
    busy.current = false
  }

  const open = (at: number) => {
    takeOver()
    setViewer({ index: at, morph: true })
  }
  // Paging in the lightbox moves the deck with it, so closing lands on the card you were watching.
  const page = (step: 1 | -1) => {
    if (!viewer) return
    const next = (viewer.index + step + n) % n
    setViewer({ index: next, morph: false })
    show(next)
  }

  // The modal hands focus back to the button that opened it, but after paging that card sits
  // behind the deck, inert, and focus is lost. Land it on the front card's video instead.
  const wasOpen = useRef(false)
  useEffect(() => {
    const isOpen = viewer !== null
    // Focus is lost if it's on the body or still inside the exiting (inert) lightbox.
    const active = document.activeElement
    const lost = !active || active === document.body || active.closest('[inert]') !== null
    if (wasOpen.current && !isOpen && lost) {
      const triggers = stage.current?.querySelectorAll<HTMLElement>('[aria-haspopup="dialog"]')
      Array.from(triggers ?? [])
        .find((trigger) => !trigger.closest('[inert]'))
        ?.focus({ preventScroll: true })
    }
    wasOpen.current = isOpen
  }, [viewer])

  const jump = (to: number) => {
    if (busy.current) return
    takeOver()
    if (to === front.current) return
    if (to === (front.current + 1) % n) return forward()
    if (to === (front.current - 1 + n) % n) return back()
    commit(to)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    // Keys from the lightbox reach here through its React portal; it pages itself.
    if (!event.currentTarget.contains(event.target as Node)) return
    if (event.key === 'ArrowRight') void forward()
    else if (event.key === 'ArrowLeft') void back()
    else return
    event.preventDefault()
  }

  if (n === 0) return null
  const current = picks[index]
  const lit = ahead ? (index + 1) % n : index

  return (
    <section
      aria-labelledby="editor-picks"
      aria-roledescription="carousel"
      onKeyDown={onKeyDown}
      onPointerEnter={() => setOver(true)}
      onPointerLeave={() => setOver(false)}
      onFocus={() => setWithin(true)}
      onBlur={(event) => setWithin(event.currentTarget.contains(event.relatedTarget))}
    >
      <h2 id="editor-picks" className="pb-1 text-sm leading-5 font-medium">
        Editor’s picks
      </h2>

      <motion.div
        ref={stage}
        className="relative mt-2"
        style={{ height: `calc(${CARD_HEIGHT} + ${(DECK.visible - 1) * DECK.offset}px)` }}
        onHoverStart={() => {
          setPointed(true)
          if (!reduceMotion) animate(spread, DECK.hoverSpread, SETTLE)
        }}
        onHoverEnd={() => {
          setPointed(false)
          animate(spread, 0, SETTLE)
        }}
        onFocus={(event) => setFocused(event.target.matches(':focus-visible'))}
        onBlur={() => setFocused(false)}
      >
        {picks.map((pick, i) => (
          <DeckCard
            key={pick.key}
            pick={pick}
            depth={(i - index + n) % n}
            playing={playing}
            warm={canPlay}
            onOpen={() => open(i)}
            total={n}
            x={x}
            lift={lift}
            turn={turn}
            spread={spread}
            draggable={!reduceMotion}
            canGrab={() => !busy.current && !turning.current}
            onThrow={forward}
            onSettle={(velocity) => animate(x, 0, { ...SETTLE, velocity })}
          />
        ))}
      </motion.div>

      {/* Quiet while the deck turns by itself; it speaks once the reader is the one moving it. */}
      <p aria-live={auto ? 'off' : 'polite'} className="sr-only">
        {`Pick ${index + 1} of ${n}: ${current.name}`}
      </p>

      {/* Previous, the dots, next: three tinted pills centred under the deck. The tint is the
          foreground at low alpha, so it reads the same on paper and in dark mode. */}
      <div className="mt-3 flex items-center justify-center gap-2">
        <StepButton label="Previous pick" icon={ArrowLeft02Icon} onClick={back} />
        <PickDots
          names={picks.map((pick) => pick.name)}
          current={index}
          lit={lit}
          turns={turns}
          running={auto}
          reduceMotion={reduceMotion}
          onReach={() => turnTo(1, TURN)}
          onSelect={jump}
        />
        <StepButton label="Next pick" icon={ArrowRight02Icon} onClick={() => forward()} />
      </div>
      <PickLightbox
        pick={viewer ? picks[viewer.index] : undefined}
        morph={viewer?.morph ?? false}
        muted={muted}
        onToggleMuted={() => setMuted((m) => !m)}
        onClose={() => setViewer(null)}
        onPage={page}
      />
    </section>
  )
}

/**
 * The dots, with one small bar marking the current pick. While the deck turns by itself the bar
 * stretches from its dot until it reaches the next; then its tail lets go and it has moved there, as
 * the card changes. On the last dot it stretches back the way it is about to go.
 *
 * The stretch is the deck's clock too: `onReach` is what turns the deck, and holding the deck holds
 * the bar where it is, so the two can't disagree.
 */
function PickDots({
  names,
  current,
  lit,
  turns,
  running,
  reduceMotion,
  onReach,
  onSelect,
}: {
  names: string[]
  current: number
  /** The dot the bar belongs on: the next pick's from the moment a turn starts. */
  lit: number
  /** Whether the deck turns by itself at all; if not, the bar stays the size of a dot. */
  turns: boolean
  /** Whether it is turning right now, rather than held. */
  running: boolean
  reduceMotion: boolean
  onReach: () => void
  onSelect: (index: number) => void
}) {
  const width = (names.length - 1) * DOT_STEP + DOT
  const start = useMotionValue(lit * DOT_STEP)
  const end = useMotionValue(lit * DOT_STEP + DOT)
  // How far the bar has stretched beyond its two ends, in px: right if positive, left if negative.
  const reach = useMotionValue(0)
  // A window onto a strip as wide as the row, so the ends stay round at any length.
  const clipPath = useTransform(() => {
    const from = start.get()
    const to = end.get()
    const by = reach.get()
    return `inset(0 ${width - to - Math.max(0, by)}px 0 ${from + Math.min(0, by)}px round ${DOT}px)`
  })

  const clock = useRef<AnimationPlaybackControls | null>(null)
  const reached = useEffectEvent(onReach)
  const last = lit === names.length - 1
  useEffect(() => {
    // Move off from the shape the bar has now, stretch included.
    const by = reach.get()
    reach.jump(0)
    start.jump(start.get() + Math.min(0, by))
    end.jump(end.get() + Math.max(0, by))
    const at = lit * DOT_STEP
    if (reduceMotion) {
      start.jump(at)
      end.jump(at + DOT)
      return
    }
    const right = at + DOT / 2 >= (start.get() + end.get()) / 2
    animate(start, at, right ? BAR_TRAIL : BAR_LEAD)
    animate(end, at + DOT, right ? BAR_LEAD : BAR_TRAIL)
    if (!turns) return
    const controls = animate(reach, last ? -DOT_STEP : DOT_STEP, {
      duration: CYCLE,
      ease: 'linear',
      onComplete: () => reached(),
    })
    clock.current = controls
    return () => {
      controls.stop()
      clock.current = null
    }
  }, [lit, last, turns, reduceMotion, start, end, reach])
  // After the effect above, so a clock that starts while the deck is held starts held.
  useEffect(() => {
    if (running) clock.current?.play()
    else clock.current?.pause()
  }, [running, lit, last, turns, reduceMotion])

  return (
    <div className="flex h-8 items-center rounded-full bg-foreground/[0.06] px-2">
      <div className="relative flex h-full items-center">
        {names.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-label={`Show ${name}`}
            aria-current={i === current || undefined}
            onClick={() => onSelect(i)}
            className="group/dot flex h-full items-center px-1 outline-none"
          >
            <span className="block size-1.5 rounded-full bg-foreground/25 transition-colors duration-150 ease-out group-hover/dot:bg-foreground/45 group-focus-visible/dot:ring-2 group-focus-visible/dot:ring-ring/60" />
          </button>
        ))}
        {/* Opaque, so the dots it passes over don't show through it. */}
        <motion.span
          aria-hidden
          style={{ clipPath, width }}
          className="pointer-events-none absolute left-1 h-1.5 bg-foreground"
        />
      </div>
    </div>
  )
}

function StepButton({
  label,
  icon,
  onClick,
}: {
  label: string
  icon: typeof ArrowLeft02Icon
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="inline-flex size-8 items-center justify-center rounded-full bg-foreground/[0.06] text-foreground/75 transition-[background-color,color,scale] duration-150 ease-out hover:bg-foreground/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none active:scale-[0.94]"
    >
      <HugeiconsIcon icon={icon} aria-hidden className="size-4" />
    </button>
  )
}

function DeckCard({
  pick,
  depth,
  playing,
  warm,
  onOpen,
  total,
  x,
  lift,
  turn,
  spread,
  draggable,
  canGrab,
  onThrow,
  onSettle,
}: {
  pick: Pick
  depth: number
  playing: boolean
  /** The front card's clip may load, so it starts at once when it's pointed at. */
  warm: boolean
  onOpen: () => void
  total: number
  x: MotionValue<number>
  lift: MotionValue<number>
  /** How far the deck has turned by itself, 0 to 1: the front card dissolves instead of leaving. */
  turn: MotionValue<number>
  spread: MotionValue<number>
  draggable: boolean
  canGrab: () => boolean
  onThrow: (direction: number, release?: { velocity: number; at: number }) => void
  onSettle: (velocity: number) => void
}) {
  const { name, author, stars, link } = pick
  const isFront = depth === 0
  // Depth as a motion value, so the transforms below read the committed depth in the same frame.
  const depthValue = useMotionValue(depth)
  useLayoutEffect(() => {
    depthValue.set(depth)
  }, [depth, depthValue])
  const gesture = useRef<{ origin: number; samples: Array<{ x: number; t: number }> } | null>(null)
  const dragged = useRef(false)
  // +1 when the card is held above its middle, -1 below, so it leans the way a held card would.
  const pivot = useMotionValue(1)

  /*
   * Motion's function-form `useTransform` subscribes to the values it reads on its first run, so
   * each transform reads every input up front, never behind a branch: a card that starts at the
   * back must still hear `x` once it reaches the front.
   */
  // Where this card sits in the stack right now: 0 is the front, and cards behind move up as the
  // front card is dragged away.
  const place = useTransform(() => {
    const d = depthValue.get()
    const l = lift.get()
    return d === 0 ? 0 : d - l
  })
  const y = useTransform(() => place.get() * (DECK.offset + spread.get()))
  const scale = useTransform(() => 1 - place.get() * DECK.scaleStep)
  // Every card stays bound to the same values for its whole life; only the front one follows `x`.
  const cardX = useTransform(() => {
    const value = x.get()
    return depthValue.get() === 0 ? value : 0
  })
  const rotate = useTransform(() => {
    const lean = Math.max(-1, Math.min(1, x.get() / 220)) * DECK.tilt * pivot.get()
    return depthValue.get() === 0 ? lean : 0
  })
  const opacity = useTransform(() => {
    const leaving = (1 - clamp01((Math.abs(x.get()) - 100) / 190)) * (1 - dissolve(turn.get()))
    // Behind, it fades in as it moves up into the last visible slot, so the stack never pops.
    const behind = clamp01(DECK.visible - place.get())
    return depthValue.get() === 0 ? leaving : behind
  })
  // Cards behind show only their outline; their text would just be noise.
  const contentOpacity = useTransform(() => 1 - clamp01(place.get()) * 0.85)
  const textOpacity = useTransform(() => {
    const d = depthValue.get()
    const t = turn.get()
    if (d === 0) return 1 - textOut(t)
    // Only while turning: a drag shows the next card's name as the front card uncovers it.
    return d === 1 && t > 0 ? textIn(t) : 1
  })
  // The front card's shadow, handed over with the front instead of switching on arrival.
  const shade = useTransform(() => 1 - clamp01(place.get()))

  /*
   * A hand-rolled horizontal drag. The pointer is only captured once it has moved, so a plain
   * click still lands on the skill link; vertical movement is left to the page (`touch-action`).
   * A card that is still springing back can be caught mid-flight and carries on from there.
   */
  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (!isFront || !draggable || event.button !== 0 || !canGrab()) return
    x.stop()
    const box = event.currentTarget.getBoundingClientRect()
    pivot.set(event.clientY < box.top + box.height / 2 ? 1 : -1)
    gesture.current = {
      origin: event.clientX - x.get(),
      samples: [{ x: event.clientX, t: event.timeStamp }],
    }
  }
  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const g = gesture.current
    if (!g) return
    if (!dragged.current) {
      if (Math.abs(event.clientX - g.samples[0].x) < 4) return
      dragged.current = true
      event.currentTarget.setPointerCapture(event.pointerId)
      // Start from where the card is, so getting past the dead zone doesn't make it jump.
      g.origin = event.clientX - x.get()
    }
    g.samples.push({ x: event.clientX, t: event.timeStamp })
    // Velocity is read over the last 100ms, not the last event, which is too noisy to throw with.
    while (g.samples.length > 2 && event.timeStamp - g.samples[0].t > 100) g.samples.shift()
    x.set(event.clientX - g.origin)
  }
  const onPointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    const g = gesture.current
    gesture.current = null
    if (!g || !dragged.current) return
    const first = g.samples[0]
    const last = g.samples[g.samples.length - 1]
    // Held still before letting go: no flick, whatever the pointer was doing earlier.
    const moving = event.timeStamp - last.t < 60 && last.t > first.t
    const velocity = moving ? ((last.x - first.x) / (last.t - first.t)) * 1000 : 0
    const offset = x.get()
    const direction = Math.sign(offset)
    const withDrag = Math.sign(velocity) === direction
    const flick = withDrag && Math.abs(velocity) > 400
    if (Math.abs(offset) > DECK.throwDistance || flick) {
      onThrow(direction, { velocity: withDrag ? velocity : 0, at: event.timeStamp })
    } else onSettle(velocity)
    // The click that ends a drag shouldn't open the skill.
    setTimeout(() => {
      dragged.current = false
    })
  }

  return (
    <motion.article
      aria-hidden={!isFront}
      inert={!isFront}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClickCapture={(event) => {
        if (dragged.current) {
          event.preventDefault()
          event.stopPropagation()
        }
      }}
      onClick={depth === 1 ? () => onThrow(1) : undefined}
      style={{
        x: cardX,
        y,
        scale,
        rotate,
        opacity,
        zIndex: total - depth,
      }}
      className={cn(
        'absolute inset-x-0 top-0 flex h-[14.25rem] touch-pan-y flex-col will-change-transform rounded-xl border bg-card p-1.5 shadow-[0_1px_2px_rgb(34_33_31/0.05)] select-none [&_*]:[-webkit-user-drag:none]',
        // The front card is always at full size, so it can lean around its middle; the cards
        // behind shrink toward their bottom edge, which keeps their peek the same at every depth.
        isFront ? 'group/card origin-center cursor-grab active:cursor-grabbing' : 'origin-bottom',
        depth === 1 && 'cursor-pointer',
      )}
    >
      <motion.span
        aria-hidden
        style={{ opacity: shade }}
        className="pointer-events-none absolute -inset-px rounded-xl shadow-[0_14px_32px_-18px_rgb(34_33_31/0.28)] dark:shadow-[0_14px_32px_-18px_rgb(0_0_0/0.8)] dark:ring-1 dark:ring-foreground/[0.03] dark:ring-inset"
      />
      <motion.div style={{ opacity: contentOpacity }} className="flex h-full flex-col">
        {/* Inner radius = card radius minus its 6px padding, so the two curves stay concentric. */}
        {/* Sits above the card's stretched skill link: the video opens the lightbox, the rest of
            the card opens the skill. Its layout id is what the lightbox stage morphs from. */}
        <motion.button
          type="button"
          layoutId={isFront ? mediaLayoutId(pick.key) : undefined}
          transition={SPRING_LAYOUT}
          onClick={onOpen}
          aria-label={`Watch ${name}`}
          aria-haspopup="dialog"
          className="group/media relative z-10 aspect-[16/10] shrink-0 cursor-zoom-in overflow-hidden rounded-lg bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          <PickVideo
            name={pick.video}
            active={isFront && playing}
            warm={isFront ? warm : depth === 1 && playing}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-black/[0.06] ring-inset dark:ring-foreground/[0.06]"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute right-2 bottom-2 inline-flex size-6 items-center justify-center rounded-md bg-black/55 text-white opacity-0 backdrop-blur-sm transition-opacity duration-150 group-hover/media:opacity-100 group-focus-visible/media:opacity-100"
          >
            <HugeiconsIcon icon={Maximize01Icon} className="size-3.5" />
          </span>
        </motion.button>

        {/* Name on its own line, then who made it and how far it has travelled: the same type as a
            directory row, so a pick reads as one of the listing's skills. The top padding matches
            the card's own, so the text sits as far from the media as from the card's edge. */}
        <motion.div
          style={{ opacity: textOpacity }}
          className="flex min-h-0 flex-1 flex-col justify-center gap-1 px-2 pt-1.5"
        >
          <h3 className="truncate text-base leading-5 font-medium tracking-[-0.011em] text-foreground">
            {'skill' in link ? (
              <Link
                to="/skills/$"
                params={{ _splat: link.skill }}
                draggable={false}
                className={stretchedLink}
              >
                {name}
              </Link>
            ) : (
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer"
                draggable={false}
                className={stretchedLink}
              >
                {name}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </h3>
          <div className="flex min-w-0 items-center gap-1.5 text-[0.8125rem] leading-4 text-muted-foreground">
            {author && <AuthorAvatar author={author} size="xs" />}
            <span className="min-w-0 flex-1 truncate">{author?.name ?? pick.user}</span>
            {stars && (
              <span
                title={`${stars.count.toLocaleString('en')} stars on ${stars.repo}`}
                className="inline-flex shrink-0 items-center gap-1 font-mono tabular-nums"
              >
                <HugeiconsIcon icon={StarIcon} aria-hidden className="size-3.5" />
                {compact.format(stars.count)}
                <span className="sr-only"> GitHub stars</span>
              </span>
            )}
          </div>
        </motion.div>
      </motion.div>
    </motion.article>
  )
}

/**
 * A pick's muted loop. Only the front card plays, while the deck is pointed at or focused, and it
 * restarts from the top each time so the clip reads in order. It and the next card preload; the
 * rest load only their poster.
 * Paused cards rewind to the first frame, which is also the poster, so nothing jumps either way.
 */
function PickVideo({ name, active, warm }: { name: string; active: boolean; warm: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (active) {
      video.currentTime = 0
      // Autoplay can still be refused (e.g. power saving); the poster stays up, which is fine.
      video.play().catch(() => {})
    } else {
      video.pause()
      video.currentTime = 0
    }
  }, [active])

  return (
    <video
      ref={ref}
      src={`/picks/${name}.mp4`}
      poster={`/picks/${name}.jpg`}
      muted
      loop
      playsInline
      disablePictureInPicture
      preload={active || warm ? 'auto' : 'none'}
      aria-hidden
      tabIndex={-1}
      className="pointer-events-none size-full object-cover"
    />
  )
}

/**
 * The lightbox for a pick: the full clip, larger and with sound available, paging through the
 * picks without closing. Built on the preview lightbox ported from shadbox.
 */
function PickLightbox({
  pick,
  morph,
  muted,
  onToggleMuted,
  onClose,
  onPage,
}: {
  pick?: Pick
  morph: boolean
  muted: boolean
  onToggleMuted: () => void
  onClose: () => void
  onPage: (step: 1 | -1) => void
}) {
  const action = lightboxControl('icon-sm')
  return (
    <PreviewLightbox
      open={Boolean(pick)}
      onClose={onClose}
      layoutId={pick && morph ? mediaLayoutId(pick.key) : null}
      caption={pick?.name}
      aspectRatio={pick?.ratio}
      logo={pick?.author && <AuthorAvatar author={pick.author} size="sm" />}
      onPrevious={() => onPage(-1)}
      onNext={() => onPage(1)}
      actions={
        pick && (
          <>
            {pick.audio && (
              <button
                type="button"
                aria-pressed={!muted}
                aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
                title={muted ? 'Turn sound on' : 'Turn sound off'}
                onClick={onToggleMuted}
                className={action}
              >
                <HugeiconsIcon
                  icon={muted ? VolumeMute02Icon : VolumeHighIcon}
                  aria-hidden
                  className="size-3.5"
                />
              </button>
            )}
            {'skill' in pick.link ? (
              <Link
                to="/skills/$"
                params={{ _splat: pick.link.skill }}
                className={lightboxControl('sm')}
              >
                Open skill
                <HugeiconsIcon icon={ArrowUpRight01Icon} data-icon="inline-end" aria-hidden />
              </Link>
            ) : (
              <a
                href={pick.link.href}
                target="_blank"
                rel="noreferrer"
                className={lightboxControl('sm')}
              >
                View post
                <HugeiconsIcon icon={ArrowUpRight01Icon} data-icon="inline-end" aria-hidden />
              </a>
            )}
          </>
        )
      }
      footer={
        pick && (
          <p className="truncate text-[0.8125rem] text-muted-foreground">
            <span className="text-foreground">{pick.author?.name ?? pick.user}</span>
            <span className="ml-3">{pick.note}</span>
          </p>
        )
      }
    >
      {pick && (
        <video
          // A new element per pick, so a paged-to clip starts from its own first frame.
          key={pick.key}
          src={`/picks/${pick.video}-full.mp4`}
          poster={`/picks/${pick.video}-full.jpg`}
          autoPlay
          loop
          muted={muted}
          playsInline
          disablePictureInPicture
          className="block size-full bg-black object-cover"
        />
      )}
    </PreviewLightbox>
  )
}
