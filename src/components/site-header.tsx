import { useEffect, useRef, useState } from 'react'
import { cn } from 'cn'
import { Link, useLocation, useMatch } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowUpRight01Icon,
  Cancel01Icon,
  GithubIcon,
  Menu01Icon,
  NewTwitterIcon,
} from '@hugeicons/core-free-icons'

import { CommandPalette } from '#/components/command-palette.tsx'
import { NavigationProgress } from '#/components/navigation-progress.tsx'
import { SubmitSkillDialog } from '#/components/submit-skill-dialog.tsx'
import { buttonVariants } from '#/components/ui/button.tsx'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from '#/components/ui/drawer.tsx'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '#/components/ui/navigation-menu.tsx'
import { ThemeToggle } from '#/components/ui/theme-toggle.tsx'
import { uiTools } from '#/data/ui-tools.ts'
import { useTheme } from '#/hooks/use-theme.ts'

const nav = [
  { to: '/skills', label: 'Design Skills' },
  { to: '/design-md', label: 'DESIGN.md' },
  { to: '/docs/mcp', label: 'MCP' },
] as const

const iconLinks = [
  { href: 'https://github.com/alibey-10/deft', label: 'Deft on GitHub', icon: GithubIcon },
  { href: 'https://x.com/alibey_10', label: 'Ali on X', icon: NewTwitterIcon },
] as const

export function SiteHeader() {
  const [submitting, setSubmitting] = useState(false)
  const isHome = useMatch({ from: '/', shouldThrow: false }) !== undefined
  // Lines up with whatever is under it: the homepage's sections or the directory's columns.
  const row = cn(
    'mx-auto flex h-14 items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]',
    isHome ? 'max-w-[100rem] px-(--gutter)' : 'max-w-page px-4 lg:px-6',
  )

  return (
    <header data-slot="site-header" className="sticky top-0 z-20 border-b bg-background">
      <div className={row}>
        <div className="flex items-center gap-7">
          <Link to="/" aria-label="Deft, home" className="-mx-1 rounded-sm px-1 py-2">
            <DeftLogo className="h-[1.125rem] w-auto" />
          </Link>
          <NavigationMenu aria-label="Sections" className="hidden lg:flex">
            <NavigationMenuList>
              {nav.map((item) => (
                <NavigationMenuItem key={item.to}>
                  <NavigationMenuLink
                    variant="bar"
                    render={<Link to={item.to} activeOptions={{ exact: true }} />}
                  >
                    {item.label}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
              <NavigationMenuItem>
                <NavigationMenuTrigger>UI Tools</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="flex w-88 flex-col gap-0.5">
                    {uiTools.map((tool) => (
                      <li key={tool.href}>
                        <NavigationMenuLink
                          href={tool.href}
                          target="_blank"
                          rel="noreferrer"
                          closeOnClick
                          className="group/tool"
                        >
                          <UiTool tool={tool} />
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>
        {/* Equal columns either side keep search in the middle of the page. */}
        <div className="hidden lg:block">
          <CommandPalette />
        </div>
        <div className="hidden items-center gap-2 justify-self-end lg:flex">
          <SubmitSkillDialog open={submitting} onOpenChange={setSubmitting} />
          <Link to="/ask" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
            Ask AI
          </Link>
          <Divider />
          <IconLinks />
        </div>
        <MobileMenu
          margin={isHome ? 'px-(--gutter)' : 'px-4'}
          onSubmitSkill={() => setSubmitting(true)}
        />
      </div>
      <NavigationProgress />
    </header>
  )
}

/**
 * The header's links, behind one button, where the header's own links don't fit
 * (below `lg`): a drawer from the bottom of the screen, near the thumb.
 */
function MobileMenu({
  margin,
  onSubmitSkill,
}: {
  /** The header's own side margin, so the links line up with the page. */
  margin: string
  onSubmitSkill: () => void
}) {
  const [open, setOpen] = useState(false)
  // A dialog picked in the menu opens once the menu has gone, so the two never hold focus at once.
  const next = useRef<() => void>(undefined)
  const pathname = useLocation({ select: (location) => location.pathname })
  const close = () => setOpen(false)

  // Also covers the browser's back button.
  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 64rem)')
    const onChange = () => wide.matches && setOpen(false)
    wide.addEventListener('change', onChange)
    return () => wide.removeEventListener('change', onChange)
  }, [])

  const closeThen = (action: () => void) => {
    next.current = action
    close()
  }

  const item = cn(
    buttonVariants({ variant: 'ghost' }),
    '-mx-2 h-12 justify-start px-2 text-lg font-normal data-[status=active]:font-medium',
  )

  return (
    <Drawer
      open={open}
      onOpenChange={setOpen}
      onOpenChangeComplete={(isOpen) => {
        if (isOpen) return
        next.current?.()
        next.current = undefined
      }}
    >
      <DrawerTrigger
        aria-label="Open menu"
        className={cn(buttonVariants({ variant: 'ghost' }), '-mr-3 size-11 lg:hidden')}
      >
        <HugeiconsIcon icon={Menu01Icon} aria-hidden className="size-5" />
      </DrawerTrigger>
      <DrawerContent>
        <div
          className={cn(
            'relative flex flex-col gap-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))]',
            margin,
          )}
        >
          <div className="flex flex-col gap-4">
            <DrawerTitle className="sr-only">Menu</DrawerTitle>
            <DrawerClose
              aria-label="Close menu"
              className={cn(
                buttonVariants({ variant: 'ghost' }),
                'absolute top-1.5 right-1 z-1 size-11',
              )}
            >
              <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-5" />
            </DrawerClose>
            <nav aria-label="Sections" className="flex flex-col">
              {nav.map((section) => (
                <Link
                  key={section.to}
                  to={section.to}
                  onClick={close}
                  activeOptions={{ exact: true }}
                  className={cn(item, 'h-14 text-[2rem] font-medium tracking-[-0.035em]')}
                >
                  {section.label}
                </Link>
              ))}
            </nav>
            <section aria-labelledby="menu-ui-tools" className="flex flex-col border-t pt-4">
              <h3 id="menu-ui-tools" className="pb-1 text-sm text-muted-foreground">
                UI Tools
              </h3>
              <ul className="-mx-2 flex flex-col">
                {uiTools.map((tool) => (
                  <li key={tool.href}>
                    <a
                      href={tool.href}
                      target="_blank"
                      rel="noreferrer"
                      onClick={close}
                      className="group/tool flex items-center gap-3 rounded-lg p-2 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <UiTool tool={tool} />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
            <div className="flex flex-col border-t pt-4">
              <Link to="/ask" onClick={close} className={item}>
                Ask AI
              </Link>
              <button type="button" onClick={() => closeThen(onSubmitSkill)} className={item}>
                Submit a skill
              </button>
            </div>
          </div>
          <div className="-mx-3 flex items-center">
            <IconLinks className="size-11 [&_svg]:size-5" />
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

/** What a link to a UI tool holds: its logo, its name over a description, and an "opens elsewhere" arrow. */
function UiTool({ tool }: { tool: (typeof uiTools)[number] }) {
  return (
    <>
      {/* The logos are light marks, so they sit on a dark tile in both themes. */}
      <img
        src={tool.logo}
        alt=""
        width={36}
        height={36}
        className="size-9 shrink-0 rounded-lg bg-[#111] ring-1 ring-foreground/10"
      />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm font-medium">{tool.name}</span>
        <span className="text-[0.8125rem] leading-snug text-pretty text-reading">
          {tool.description}
        </span>
      </span>
      <HugeiconsIcon
        icon={ArrowUpRight01Icon}
        aria-hidden
        className="size-4 shrink-0 text-muted-foreground group-hover/tool:text-foreground"
      />
      <span className="sr-only">(opens in a new tab)</span>
    </>
  )
}

/** GitHub, X and the theme. */
function IconLinks({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme()
  const themeLabel = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
  const button = cn(buttonVariants({ variant: 'ghost', size: 'icon' }), className)
  return (
    <>
      {iconLinks.map(({ href, label, icon }) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={label}
          title={label}
          className={button}
        >
          <HugeiconsIcon icon={icon} aria-hidden />
        </a>
      ))}
      <ThemeToggle
        aria-label={themeLabel}
        title={themeLabel}
        onClick={toggleTheme}
        className={button}
      />
    </>
  )
}

function Divider() {
  return <span aria-hidden className="mx-1 h-4 w-px bg-border" />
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
  className,
}: {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  children?: React.ReactNode
  /** Set the intro in the skill body's reading style: mono eyebrow, lighter title, larger text. */
  reading?: boolean
  /** A page that opens on its title (`/skills`, `/ask`): display size at weight 500, with more air. */
  hero?: boolean
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col',
        hero ? 'gap-4 pt-2 pb-18 lg:-mt-0.5 lg:pt-0' : 'gap-3 pb-10',
        className,
      )}
    >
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
