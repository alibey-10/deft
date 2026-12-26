export const SITE_URL = 'https://usedeft.dev'

const absolute = (path: string) => new URL(path, SITE_URL).toString()

type Crumb = { name: string; path: string }

/** Breadcrumb trail for search results, from the first page under the home page to the current one. */
export const breadcrumbs = (crumbs: Crumb[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map(({ name, path }, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: absolute(path),
  })),
})

/**
 * Head tags for a page with its own title: the title and description, repeated for link previews,
 * the page's canonical URL, and structured data (schema.org nodes) if it has any.
 */
export function pageHead({
  title,
  description,
  path,
  structuredData = [],
}: {
  title: string
  description: string
  path: string
  structuredData?: object[]
}) {
  const url = absolute(path)
  return {
    meta: [
      { title },
      { name: 'description', content: description },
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
