import { cn } from 'cn'
import { Link, useMatch } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { GithubIcon, NewTwitterIcon } from '@hugeicons/core-free-icons'

import { CommandPalette } from '#/components/command-palette.tsx'
import { NavigationProgress } from '#/components/navigation-progress.tsx'
import { SubmitSkillDialog } from '#/components/submit-skill-dialog.tsx'
import { buttonVariants } from '#/components/ui/button.tsx'
import { ThemeToggle } from '#/components/ui/theme-toggle.tsx'
import { useTheme } from '#/hooks/use-theme.ts'

const nav = [
  { to: '/skills', label: 'Skills' },
  { to: '/topics', label: 'Topics' },
  { to: '/authors', label: 'Authors' },
] as const

export function SiteHeader() {
  const { theme, toggleTheme } = useTheme()
  // The homepage has no sidebar, so its sections sit beside the logo at every width.
  const isHome = useMatch({ from: '/', shouldThrow: false }) !== undefined
  const themeLabel = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'

  return (
    <header data-slot="site-header" className="sticky top-0 z-20 border-b bg-background">
      <div
        className={cn(
          'mx-auto flex h-14 items-center justify-between gap-4',
          // Lines up with whatever is under it: the homepage's sections or the directory's columns.
          isHome ? 'max-w-[100rem] px-(--gutter)' : 'max-w-page px-4 lg:px-6',
        )}
      >
        <div className="flex items-center gap-7">
          <Link to="/" aria-label="Deft, home" className="-mx-1 rounded-sm px-1 py-2">
            <DeftLogo className="h-[1.125rem] w-auto" />
          </Link>
          {isHome && (
            <nav aria-label="Sections" className="hidden items-center gap-1 text-sm lg:flex">
              <SectionLinks />
            </nav>
          )}
        </div>
        {/* Three groups: find, contribute, then the quiet utilities. */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <CommandPalette />
          <Divider />
          <Link
            to="/docs/mcp"
            className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'max-sm:hidden' })}
          >
            MCP
          </Link>
          <SubmitSkillDialog />
          <Link to="/ask" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
            Ask AI
          </Link>
          <Divider />
          <a
            href="https://github.com/alibey-10/deft"
            target="_blank"
            rel="noreferrer"
            aria-label="Deft on GitHub"
            title="Deft on GitHub"
            className={buttonVariants({ variant: 'ghost', size: 'icon' })}
          >
            <HugeiconsIcon icon={GithubIcon} aria-hidden />
          </a>
          <a
            href="https://x.com/alibey_10"
            target="_blank"
            rel="noreferrer"
            aria-label="Ali on X"
            title="Ali on X"
            className={buttonVariants({ variant: 'ghost', size: 'icon' })}
          >
            <HugeiconsIcon icon={NewTwitterIcon} aria-hidden />
          </a>
          <ThemeToggle
            aria-label={themeLabel}
            title={themeLabel}
            onClick={toggleTheme}
            className={buttonVariants({ variant: 'ghost', size: 'icon' })}
          />
        </div>
      </div>
      {/* Below `lg` the sidebar is hidden, so the sections get a row of their own. */}
      <nav
        aria-label="Sections"
        className={cn(
          'mx-auto flex h-10 max-w-page items-center gap-1 border-t text-sm lg:hidden',
          isHome ? 'px-[calc(var(--gutter)-0.5rem)]' : 'px-2',
        )}
      >
        <SectionLinks />
      </nav>
      <NavigationProgress />
    </header>
  )
}

function SectionLinks() {
  return nav.map((item) => (
    <Link
      key={item.to}
      to={item.to}
      activeOptions={{ exact: item.to === '/skills' }}
      className="rounded-md px-2 py-1.5 text-muted-foreground hover:text-foreground data-[status=active]:font-medium data-[status=active]:text-foreground"
    >
      {item.label}
    </Link>
  ))
}

function Divider() {
  return <span aria-hidden className="mx-1 h-4 w-px bg-border max-sm:hidden" />
}

/**
 * The wordmark, drawn rather than typeset: one stroke weight, and a single crossbar shared by
 * the f and the t. `public/logo.svg` is the same drawing as a standalone file.
 */
export function DeftLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 2 48.5 20"
      aria-hidden
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
    >
      <circle cx="7" cy="15" r="5" />
      <path d="M12 4v16M17.2 15H27a5 5 0 1 0-1.17 3.21M33.5 20V8a4 4 0 0 1 4-4h1M42.5 5.5V16a4 4 0 0 0 4 4h1.2M30.3 10h17" />
    </svg>
  )
}

export function PageIntro({
  eyebrow,
  title,
  description,
  children,
  reading = false,
  hero = false,
}: {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  children?: React.ReactNode
  /** Set the intro in the skill body's reading style: mono eyebrow, lighter title, larger text. */
  reading?: boolean
  /** The home page's intro: a display-size title at weight 500, more air, and a long break before the list. */
  hero?: boolean
}) {
  return (
    <div className={cn('flex flex-col', hero ? 'gap-4 pt-2 pb-18' : 'gap-3 pb-10')}>
      {eyebrow && (
        <div
          className={cn(
            'text-sm text-muted-foreground',
            reading && 'font-mono text-[0.8125rem] tracking-[0.04em]',
          )}
        >
          {eyebrow}
        </div>
      )}
      <h1
        className={cn(
          'text-balance',
          hero
            ? 'text-[2.75rem] leading-[1.04] font-medium tracking-[-0.035em] sm:text-[3.75rem]'
            : cn(
                'text-[2.25rem] leading-[1.08] tracking-[-0.025em] sm:text-[2.625rem]',
                reading ? 'font-medium' : 'font-semibold',
              ),
        )}
      >
        {title}
      </h1>
      {description && (
        <p
          className={cn(
            'text-pretty',
            reading
              ? 'text-[1.1875rem] leading-[1.6] text-reading'
              : 'max-w-[62ch] text-[1.0625rem] leading-relaxed text-muted-foreground',
          )}
        >
          {description}
        </p>
      )}
      {children}
    </div>
  )
}
