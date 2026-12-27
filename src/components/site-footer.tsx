import { useId } from 'react'
import { cn } from 'cn'
import { Link } from '@tanstack/react-router'

import { DeftConstruction } from '#/components/deft-construction.tsx'
import { uiTools } from '#/data/ui-tools.ts'

const groups = [
  {
    title: 'Browse',
    links: [
      { to: '/skills', label: 'Design Skills' },
      { to: '/topics', label: 'Topics' },
      { to: '/authors', label: 'Authors' },
      { to: '/design-md', label: 'DESIGN.md' },
    ],
  },
  {
    title: 'Deft',
    links: [
      { to: '/ask', label: 'Ask Deft' },
      { to: '/docs/mcp', label: 'MCP' },
      { href: 'https://github.com/alibey-10/deft', label: 'GitHub' },
    ],
  },
  {
    title: 'UI Tools',
    links: uiTools.map(({ href, name }) => ({ href, label: name })),
  },
] as const

const linkClass =
  'inline-block rounded-sm py-1 underline decoration-transparent underline-offset-[0.3em] outline-offset-3 transition-[text-decoration-color] duration-150 ease-out hover:decoration-current focus-visible:decoration-current focus-visible:outline-2 focus-visible:outline-ring'

/** The wordmark, drawn as a construction, and the site's links in three groups, in the color of the text around it. */
export function SiteFooter({ className }: { className?: string }) {
  const id = useId()

  return (
    <footer className={cn('flex flex-col gap-8 md:flex-row md:justify-between', className)}>
      <DeftConstruction className="shrink-0 self-start" />
      <nav
        aria-label="Footer"
        className="flex justify-between gap-x-4 text-sm leading-5 sm:justify-start sm:gap-x-16 sm:text-[0.9375rem] md:gap-x-12 lg:gap-x-20"
      >
        {groups.map(({ title, links }, index) => (
          <div key={title} className="flex flex-col gap-2">
            <p id={`${id}-${index}`} className="font-semibold">
              {title}
            </p>
            <ul aria-labelledby={`${id}-${index}`} className="flex flex-col">
              {links.map((link) => (
                <li key={link.label}>
                  {'to' in link ? (
                    <Link to={link.to} className={linkClass}>
                      {link.label}
                    </Link>
                  ) : (
                    <a href={link.href} target="_blank" rel="noreferrer" className={linkClass}>
                      {link.label}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </footer>
  )
}
