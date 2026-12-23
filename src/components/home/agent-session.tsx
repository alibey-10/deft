import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { convexQuery } from '@convex-dev/react-query'
import { useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { StarIcon } from '@hugeicons/core-free-icons'

import { api } from '../../../convex/_generated/api'
import { BookingCard } from '#/components/home/booking-card.tsx'
import { InstallCommand } from '#/components/install-command.tsx'

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
const MCP_URL = 'https://usedeft.dev/mcp'

const QUERY = 'wcag'
const LIMIT = 4

/** The query behind the MCP server's `search_skills` (lib/mcp/tools.server.ts), with this input. */
export const agentSearchQuery = convexQuery(api.directory.list, {
  q: QUERY,
  paginationOpts: { numItems: LIMIT, cursor: null },
})

const TASK = 'People can’t read the times on the booking form. Fix it.'

/** When each part of the session happens after it scrolls into view, in ms. */
const at = (ms: number) => ({ '--at': ms }) as CSSProperties
const SEARCH = 900
const READ = 1700
/** The scan's own length is in styles/home-agent.css. */
const SCAN = 2500
const DONE = 4200

/** `waiting` from when scripts run until its top is `margin` up the screen, if it starts below. */
function useArrival(target: RefObject<HTMLElement | null>, margin: string) {
  const [state, setState] = useState<'waiting' | 'shown'>()

  useEffect(() => {
    const node = target.current
    if (!node || node.getBoundingClientRect().top < window.innerHeight) return
    setState('waiting')
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        setState('shown')
        observer.disconnect()
      },
      { rootMargin: `0px 0px ${margin} 0px` },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [target, margin])

  return state
}

/**
 * Deft from the agent's side: the terminal, and beside it the form it is working on, which is the
 * one from five-rules.tsx again. The task is an example, but the search is the real one: the same
 * query the MCP tool runs, with whatever the directory returns today.
 */
export function AgentSession() {
  const { data } = useSuspenseQuery(agentSearchQuery)
  const results = data.page
  const top = results[0]
  const session = useRef<HTMLDivElement>(null)
  const form = useRef<HTMLDivElement>(null)
  const state = useArrival(session, '-40%')
  // On a phone the form is a scroll further down, so it waits for you by itself.
  const formState = useArrival(form, '-45%')

  return (
    <section data-slot="home-agent" aria-labelledby="agent-title">
      <div className="mx-auto flex max-w-[100rem] flex-col gap-[clamp(2.5rem,7svh,4.5rem)] px-(--gutter)">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-7 lg:grid-cols-[repeat(2,minmax(0,1fr))]">
          <h2 id="agent-title" data-slot="home-statement">
            Or let your agent do the looking.
          </h2>
          <div className="flex min-w-0 flex-col gap-6 lg:justify-end">
            <p className="max-w-[34rem] text-[clamp(1.0625rem,1.5vw,1.375rem)] leading-[1.45] text-pretty text-muted-foreground">
              Connect Deft once. From then on, your agent searches the directory mid-task and reads
              the skill it needs. Free, with no account or API key.
            </p>
            <div className="flex flex-col gap-3">
              <InstallCommand command={`claude mcp add --transport http deft ${MCP_URL}`} />
              <Link
                to="/docs/mcp"
                className="w-fit text-[0.9375rem] underline decoration-border underline-offset-4 hover:decoration-foreground"
              >
                Set up Cursor, VS Code, Codex and others
              </Link>
            </div>
          </div>
        </div>

        <figure className="min-w-0">
          <div ref={session} data-slot="agent-stage" data-state={state}>
            <div data-slot="session">
              <p>
                <span aria-hidden className="text-redline select-none">
                  ›{' '}
                </span>
                {TASK.split(' ').map((word, index) => (
                  <span key={index} data-late="now" style={at(120 + index * 55)}>
                    {word}{' '}
                  </span>
                ))}
              </p>
              <div>
                <div data-late style={at(SEARCH)}>
                  <Call tool="search_skills" input={`query: "${QUERY}"`} />
                </div>
                <ul className="mt-2 flex flex-col">
                  {results.map((skill, index) => (
                    <li
                      key={skill.pathSlug}
                      data-late
                      style={at(SEARCH + 260 + index * 80)}
                      className="flex min-w-0 items-center gap-4"
                    >
                      <Link
                        to="/skills/$"
                        params={{ _splat: skill.pathSlug }}
                        className="min-w-0 flex-1 truncate decoration-redline underline-offset-4 outline-none hover:underline focus-visible:underline"
                      >
                        <span className="opacity-65">{skill.user}/</span>
                        {skill.name}
                      </Link>
                      {skill.stars !== undefined && (
                        <span className="inline-flex shrink-0 items-center gap-1 tabular-nums opacity-65">
                          <HugeiconsIcon icon={StarIcon} aria-hidden className="size-3.5" />
                          {compact.format(skill.stars)}
                          <span className="sr-only"> stars</span>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
              {top && (
                <div data-late style={at(READ)}>
                  <Call tool="get_skill" input={`pathSlug: "${top.pathSlug}"`} />
                  <p className="mt-2 opacity-65">
                    SKILL.md, read from {top.user}/{top.repo} on GitHub
                  </p>
                </div>
              )}
              <p data-late style={at(DONE)}>
                Fixed. The times were pale gray, at 2.2:1 contrast. They’re at 16.5:1 now, and at
                least 44 px tall.
              </p>
            </div>

            {/* What the terminal says in words. */}
            <div
              ref={form}
              data-slot="agent-form"
              data-state={formState}
              style={at(SCAN)}
              aria-hidden
              inert
            >
              <div data-slot="rules-layer" data-rule="layout">
                <BookingCard applied={3} marks={false} />
              </div>
              <div data-slot="rules-layer" data-rule="access">
                <BookingCard applied={4} />
              </div>
              <span data-slot="rules-line">{top && <b>{top.name}</b>}</span>
            </div>
          </div>
          <figcaption className="pt-4 text-sm text-muted-foreground">
            The task is an example. The search results are live.
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

function Call({ tool, input }: { tool: string; input: string }) {
  return (
    <p className="break-words">
      <span className="opacity-65">deft </span>
      <span className="text-redline">{tool}</span>
      <span className="opacity-65">({input})</span>
    </p>
  )
}
