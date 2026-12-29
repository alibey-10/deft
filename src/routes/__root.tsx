import type { QueryClient } from '@tanstack/react-query'
import {
  HeadContent,
  Link,
  Scripts,
  createRootRouteWithContext,
  useMatches,
  useRouteContext,
} from '@tanstack/react-router'
import { cn } from 'cn'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import { DirectorySidebar } from '#/components/directory-sidebar.tsx'
import { ScrollFade } from '#/components/scroll-fade.tsx'
import { SiteFooter } from '#/components/site-footer.tsx'
import { SiteHeader } from '#/components/site-header.tsx'
import { WebMcpTools } from '#/components/webmcp-tools.tsx'
import { NavHotkeys } from '#/hooks/use-nav-hotkeys.ts'
import { ThemeHotkey } from '#/hooks/use-theme.ts'
import { directoryQuery } from '#/lib/directory.ts'
import { linkClass } from '#/lib/link-class.ts'
import { SITE_URL } from '#/lib/page-head.ts'
import { getTheme, type Theme } from '#/lib/theme.ts'
import appCss from '../styles.css?url'

const OG_IMAGE_URL = `${SITE_URL}/og.png`
const OG_IMAGE_ALT = 'Teach your agent good design. Design skills for coding agents, on Deft.'
const SITE_TITLE = 'Design Skills Directory for Coding Agents | Deft'
const SITE_DESCRIPTION =
  'Browse design skills for coding agents. Find SKILL.md guides for accessibility, motion, typography, and design systems by topic or author.'

/**
 * Pages without the directory sidebar. Its topics and authors are for finding skills, which isn't
 * what the DESIGN.md and MCP pages are about, and the topic and author lists would repeat it.
 */
const NO_SIDEBAR_ROUTES = ['/design-md/', '/design-md/$slug', '/docs/mcp', '/topics/', '/authors/']

/** The pages that end in the footer. The homepage has its own, inside its closing section. */
const FOOTER_ROUTES = [
  '/skills/$',
  '/topics/',
  '/topics/$topic',
  '/authors/',
  '/authors/$author',
  '/design-md/',
  '/design-md/$slug',
  '/docs/mcp',
]

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient
}>()({
  beforeLoad: (): { theme: Theme } => ({ theme: getTheme() }),
  // Every page and the sidebar read the directory, so load it once here (also during SSR).
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(directoryQuery)
  },
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1, interactive-widget=resizes-content',
      },
      {
        title: SITE_TITLE,
      },
      {
        name: 'description',
        content: SITE_DESCRIPTION,
      },
      // Open Graph / X (Twitter) cards. Crawlers need absolute image URLs.
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Deft' },
      { property: 'og:url', content: `${SITE_URL}/` },
      { property: 'og:title', content: SITE_TITLE },
      {
        property: 'og:description',
        content: SITE_DESCRIPTION,
      },
      { property: 'og:image', content: OG_IMAGE_URL },
      { property: 'og:image:type', content: 'image/png' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      {
        property: 'og:image:alt',
        content: OG_IMAGE_ALT,
      },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: SITE_TITLE },
      {
        name: 'twitter:description',
        content: SITE_DESCRIPTION,
      },
      { name: 'twitter:image', content: OG_IMAGE_URL },
      {
        name: 'twitter:image:alt',
        content: OG_IMAGE_ALT,
      },
    ],
    links: [
      {
        rel: 'preconnect',
        href: 'https://fonts.googleapis.com',
      },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Hanken+Grotesk:ital,wght@0,400..700;1,400..700&family=Fragment+Mono&display=swap',
      },
      {
        rel: 'stylesheet',
        href: appCss,
      },
      {
        rel: 'icon',
        type: 'image/svg+xml',
        href: '/favicon.svg',
      },
    ],
    scripts: [
      // Ahrefs Web Analytics
      {
        src: 'https://analytics.ahrefs.com/analytics.js',
        'data-key': 'PUSk2/bhhpbGTSkQY9QFCg',
        async: true,
      },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
})

function NotFound() {
  return (
    <div className="flex flex-col items-center gap-3 py-24 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <Link to="/skills" className={cn('text-sm', linkClass)}>
        Browse all skills
      </Link>
    </div>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  const { theme } = useRouteContext({ from: '__root__' })
  // The homepage and the DESIGN.md list run edge to edge.
  const isWide = useMatches({
    select: (matches) => ['/', '/design-md/'].includes(matches.at(-1)?.routeId ?? ''),
  })
  const hasSidebar = useMatches({
    select: (matches) => !NO_SIDEBAR_ROUTES.includes(matches.at(-1)?.routeId ?? ''),
  })
  const hasFooter = useMatches({
    select: (matches) => FOOTER_ROUTES.includes(matches.at(-1)?.routeId ?? ''),
  })

  return (
    <html
      lang="en"
      className={cn(theme === 'dark' && 'dark', 'scroll-smooth antialiased')}
      suppressHydrationWarning
    >
      <head>
        <HeadContent />
      </head>
      <body>
        <ThemeHotkey />
        <NavHotkeys />
        <WebMcpTools />
        <SiteHeader />
        {isWide ? (
          <main tabIndex={-1} className="outline-none">
            {children}
          </main>
        ) : (
          <div className="mx-auto flex max-w-page gap-8 px-4 lg:px-6 xl:gap-gutter">
            {hasSidebar && (
              <aside
                data-slot="directory-sidebar"
                className="sticky top-14 hidden h-[calc(100svh-3.5rem)] w-64 shrink-0 py-6 lg:block"
              >
                <DirectorySidebar />
              </aside>
            )}
            <main tabIndex={-1} className="min-w-0 flex-1 pt-(--page-top) pb-10 outline-none">
              <ScrollFade />
              {children}
            </main>
          </div>
        )}
        {hasFooter && (
          // Under the sidebar as well as the content, so the sidebar scrolls away before it.
          <div className="mx-auto mt-6 max-w-page px-4 lg:px-6">
            <SiteFooter className="border-t py-10" />
          </div>
        )}
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}
