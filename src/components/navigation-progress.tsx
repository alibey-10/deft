import { useRouterState } from '@tanstack/react-router'

/**
 * A thin line along the bottom of the site header while the next page loads. Most pages are ready
 * on click (they preload on hover), so it waits a moment before showing and is rarely seen.
 */
export function NavigationProgress() {
  const loading = useRouterState({
    select: ({ status, location, resolvedLocation }) =>
      status === 'pending' && location.pathname !== resolvedLocation?.pathname,
  })
  return <span aria-hidden data-slot="navigation-progress" data-loading={loading || undefined} />
}
