import { cn } from 'cn'
import { createFileRoute, Link } from '@tanstack/react-router'

import { PageIntro } from '#/components/site-header.tsx'
import { useDirectory, type TopicSlug } from '#/lib/directory.ts'
import { linkClass } from '#/lib/link-class.ts'
import { breadcrumbs, pageHead } from '#/lib/page-head.ts'

export const Route = createFileRoute('/topics/')({
  head: () =>
    pageHead({
      title: 'Design Skills by Topic: Motion, UI, Accessibility | Deft',
      description:
        'Browse design skills for coding agents by topic: motion, typography, color, accessibility and more, plus React, Next.js and SwiftUI.',
      path: '/topics',
      structuredData: [breadcrumbs([{ name: 'Topics', path: '/topics' }])],
    }),
  component: TopicsPage,
})

function TopicsPage() {
  const { topicsWithSkills } = useDirectory()
  const groups = [
    { title: 'Design engineering', items: topicsWithSkills.filter((t) => t.isDesignCore) },
    { title: 'Frameworks & libraries', items: topicsWithSkills.filter((t) => !t.isDesignCore) },
  ]

  return (
    <div className="mx-auto max-w-5xl">
      <PageIntro
        hero
        title="Design skills by topic"
        description={
          <>
            Find design skills for the part of the interface you’re working on, from{' '}
            <TopicLink topic="motion">motion</TopicLink> and{' '}
            <TopicLink topic="typography">typography</TopicLink> to{' '}
            <TopicLink topic="accessibility">accessibility</TopicLink>, or for your framework.
          </>
        }
        className="pb-14"
      />
      <div className="flex flex-col gap-14">
        {groups.map((group) => (
          <section key={group.title} className="flex flex-col gap-4">
            <h2 className="text-[1.3125rem] font-semibold tracking-[-0.015em]">{group.title}</h2>
            <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((topic) => (
                <li key={topic.slug}>
                  <Link
                    to="/topics/$topic"
                    params={{ topic: topic.slug }}
                    className="group/entry relative flex h-full flex-col gap-1.5 border-t pt-4 pb-6 text-sm outline-none before:absolute before:inset-x-0 before:-top-px before:h-px before:origin-left before:scale-x-0 before:bg-redline before:transition-transform before:duration-300 before:ease-out hover:before:scale-x-100 focus-visible:before:scale-x-100 motion-reduce:before:transition-none"
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="text-base font-semibold tracking-[-0.01em] group-hover/entry:underline group-hover/entry:decoration-redline/60 group-hover/entry:underline-offset-4 group-focus-visible/entry:underline group-focus-visible/entry:decoration-redline">
                        {topic.label}
                      </span>
                      <span className="relative text-muted-foreground tabular-nums">
                        {topic.count}
                        <span className="sr-only">{topic.count === 1 ? ' skill' : ' skills'}</span>
                      </span>
                    </span>
                    <span className="leading-relaxed text-muted-foreground">
                      {topic.description}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}

function TopicLink({ topic, children }: { topic: TopicSlug; children: string }) {
  return (
    <Link to="/topics/$topic" params={{ topic }} className={cn(linkClass, 'text-foreground')}>
      {children}
    </Link>
  )
}
