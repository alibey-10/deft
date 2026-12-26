import { useId } from 'react'
import { cn } from 'cn'
import { Link } from '@tanstack/react-router'

import { DeftLogo } from '#/components/site-header.tsx'
import { uiTools } from '#/data/ui-tools.ts'

const links = [
  { to: '/skills', label: 'Design Skills' },
  { to: '/design-md', label: 'DESIGN.md' },
  { to: '/topics', label: 'Topics' },
  { to: '/authors', label: 'Authors' },
  { to: '/ask', label: 'Ask Deft' },
  { to: '/docs/mcp', label: 'MCP' },
] as const

const linkClass =
  'rounded-sm underline decoration-current/45 underline-offset-[0.3em] outline-offset-3 transition-[text-decoration-color] duration-150 ease-out hover:decoration-current focus-visible:decoration-current focus-visible:outline-2 focus-visible:outline-ring'

/** The wordmark and the site's links, in the color of the text around it. */
export function SiteFooter({ className }: { className?: string }) {
  const toolsId = useId()

  return (
    <footer
      className={cn('flex flex-col gap-8 md:flex-row md:items-end md:justify-between', className)}
    >
      <DeftLogo className="h-[clamp(3.5rem,9vw,8rem)] w-auto shrink-0 self-start" />
      <div className="flex flex-col gap-4 text-[0.9375rem] sm:text-[1.0625rem] md:items-end">
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-3">
            {links.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href="https://github.com/alibey-10/deft"
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                GitHub
              </a>
            </li>
          </ul>
        </nav>
        <div className="flex flex-wrap gap-x-4 gap-y-3 sm:gap-x-6">
          <p id={toolsId} className="font-medium">
            UI Tools
          </p>
          <ul aria-labelledby={toolsId} className="flex flex-wrap gap-x-4 gap-y-3 sm:gap-x-6">
            {uiTools.map((tool) => (
              <li key={tool.href}>
                <a href={tool.href} target="_blank" rel="noreferrer" className={linkClass}>
                  {tool.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
