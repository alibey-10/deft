import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { useInView, useReducedMotion } from 'motion/react'

import { TopicWord } from '#/components/home/topic-word.tsx'
import { SkillSearch } from '#/components/skill-search.tsx'
import { useDirectory, type TopicSlug } from '#/lib/directory.ts'

/** The topics that answer the question, in the order that fills the lines best. */
const SHOWN: TopicSlug[] = [
  'motion',
  'typography',
  'taste',
  'accessibility',
  'craft',
  'color',
  'interaction',
  'visual',
  'systems',
  'react',
  'performance',
  'threejs',
]

/** How long each word has the stage when nobody is pointing at one, in ms. */
const TURN = 2600

/**
 * The directory's topics as one block of display type, where every word does what it says
 * (topic-word.tsx). Pointing at one plays it. Left alone they take turns, one at a time.
 */
export function TopicWall() {
  const { topicsWithSkills } = useDirectory()
  const navigate = useNavigate()
  const wall = useRef<HTMLUListElement>(null)
  const inView = useInView(wall, { amount: 0.6 })
  const reduceMotion = useReducedMotion() ?? false
  const [query, setQuery] = useState('')
  const [turn, setTurn] = useState(-1)
  const [pointed, setPointed] = useState<TopicSlug>()

  const topics = SHOWN.flatMap(
    (slug) => topicsWithSkills.find((topic) => topic.slug === slug) ?? [],
  )
  const playing = inView && !reduceMotion && !pointed
  const count = topics.length

  useEffect(() => {
    if (!playing || count === 0) return
    const next = () => setTurn((current) => (current + 1) % count)
    const first = setTimeout(next, 500)
    const timer = setInterval(next, TURN)
    return () => {
      clearTimeout(first)
      clearInterval(timer)
    }
  }, [playing, count])

  const on = pointed ?? (playing ? topics[turn]?.slug : undefined)
  const described =
    topics.find((topic) => topic.slug === (pointed ?? topics[turn]?.slug)) ?? topics[0]

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const q = query.trim()
    void navigate({ to: '/skills', search: q ? { q } : {} })
  }

  return (
    <section data-slot="home-topics" aria-labelledby="topics-title">
      <div className="mx-auto flex max-w-[100rem] flex-col px-(--gutter)">
        <div className="flex flex-col gap-8 pb-[clamp(2.5rem,7svh,4.5rem)] lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <h2 id="topics-title" data-slot="home-statement" data-size="wide">
            What should your agent get better at?
          </h2>
          <form onSubmit={onSubmit} className="w-full lg:max-w-[26rem] lg:pb-2">
            <SkillSearch
              value={query}
              onChange={setQuery}
              placeholder="Search skills…"
              className="h-12 px-4 text-base"
            />
          </form>
        </div>
        <ul
          ref={wall}
          data-slot="topic-wall"
          data-pointing={pointed ? '' : undefined}
          aria-label="Topics"
          onPointerLeave={() => setPointed(undefined)}
        >
          {topics.map((topic) => (
            <li key={topic.slug}>
              <Link
                to="/topics/$topic"
                params={{ topic: topic.slug }}
                data-current={topic.slug === on || undefined}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') setPointed(topic.slug)
                }}
                onFocus={(event) => {
                  if (event.target.matches(':focus-visible')) setPointed(topic.slug)
                }}
                onBlur={() => setPointed(undefined)}
              >
                <TopicWord slug={topic.slug} label={topic.label} on={topic.slug === on} />
              </Link>
            </li>
          ))}
        </ul>
        <div data-slot="topic-foot">
          <p key={described?.slug}>{described?.description}</p>
          <Link
            to="/topics"
            className="w-fit shrink-0 text-[1.0625rem] underline decoration-border underline-offset-4 hover:decoration-foreground"
          >
            All topics
          </Link>
        </div>
      </div>
    </section>
  )
}
