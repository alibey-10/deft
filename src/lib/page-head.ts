export const SITE_URL = 'https://usedeft.dev'

export const absoluteUrl = (path: string) => new URL(path, SITE_URL).toString()

type Crumb = { name: string; path: string }

/** Breadcrumb trail for search results, from the first page under the home page to the current one. */
export const breadcrumbs = (crumbs: Crumb[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map(({ name, path }, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: absoluteUrl(path),
  })),
})

/**
 * Head tags for a page with its own title: the title and description, repeated for link previews,
 * the page's canonical URL, optional robots directive, and structured data (schema.org nodes).
 */
export function pageHead({
  title,
  description,
  path,
  robots,
  structuredData = [],
}: {
  title: string
  description: string
  path: string
  robots?: string
  structuredData?: object[]
}) {
  const url = absoluteUrl(path)
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      ...(robots ? [{ name: 'robots', content: robots }] : []),
      { property: 'og:url', content: url },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      ...(structuredData.length > 0
        ? [
            {
              'script:ld+json': { '@context': 'https://schema.org', '@graph': structuredData },
            },
          ]
        : []),
    ],
    links: [{ rel: 'canonical', href: url }],
  }
}
