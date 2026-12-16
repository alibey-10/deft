import { cn } from 'cn'
import { Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { GithubIcon, NewTwitterIcon, SparklesIcon } from '@hugeicons/core-free-icons'

import { CommandPalette } from '#/components/command-palette.tsx'
import { SubmitSkillDialog } from '#/components/submit-skill-dialog.tsx'
import { buttonVariants } from '#/components/ui/button.tsx'
import { ThemeToggle } from '#/components/ui/theme-toggle.tsx'
import { useTheme } from '#/hooks/use-theme.ts'

const nav = [
  { to: '/', label: 'Skills' },
  { to: '/topics', label: 'Topics', hotkey: 'T' },
  { to: '/authors', label: 'Authors', hotkey: 'A' },
] as const

export function SiteHeader() {
  const { theme, toggleTheme } = useTheme()
  const themeLabel = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'

  return (
    <header className="sticky top-0 z-20 border-b bg-background">
      <div className="mx-auto flex h-14 max-w-[94rem] items-center justify-between gap-4 px-4">
        <Link to="/" aria-label="Deft, home" className="-mx-1 rounded-sm px-1 py-2">
          <DeftLogo />
        </Link>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/docs/mcp"
            className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'max-sm:hidden' })}
          >
            MCP
          </Link>
          <SubmitSkillDialog />
          <Link
            to="/ask"
            aria-label="Ask AI"
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <HugeiconsIcon icon={SparklesIcon} data-icon="inline-start" aria-hidden />
            <span className="max-sm:hidden">Ask AI</span>
          </Link>
          <CommandPalette />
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
      <nav className="mx-auto flex h-10 max-w-[94rem] items-center gap-1 border-t px-2 text-sm lg:hidden">
        {nav.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.to === '/' }}
            className="rounded-md px-2 py-1.5 text-muted-foreground hover:text-foreground data-[status=active]:font-medium data-[status=active]:text-foreground"
          >
            {'hotkey' in item && <HotkeyHint keyName={item.hotkey} />}
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}

/** A bracketed key hint, e.g. `[T]`, shown before a nav label. Hidden on touch-only widths. */
export function HotkeyHint({ keyName }: { keyName: string }) {
  return (
    <kbd className="mr-1.5 font-mono text-xs text-muted-foreground/70 max-sm:hidden" aria-hidden>
      [{keyName}]
    </kbd>
  )
}

/**
 * The wordmark, drawn rather than typeset: one stroke weight, and a single crossbar shared by
 * the f and the t. `public/logo.svg` is the same drawing as a standalone file.
 */
function DeftLogo() {
  return (
    <svg
      viewBox="0 2 48.5 20"
      aria-hidden
      className="h-[1.125rem] w-auto"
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
}: {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  children?: React.ReactNode
  /** Set the intro in the skill body's reading style: mono eyebrow, lighter title, larger text. */
  reading?: boolean
}) {
  return (
    <div className="flex flex-col gap-3 pb-10">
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
          'text-[2.25rem] leading-[1.08] tracking-[-0.025em] text-balance sm:text-[2.625rem]',
          reading ? 'font-medium' : 'font-semibold',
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
