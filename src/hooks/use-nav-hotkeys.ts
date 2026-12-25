import { useHotkey } from '@tanstack/react-hotkeys'

/** `id` of the sidebar's filter input, focused by the T hotkey. */
export const SIDEBAR_FILTER_ID = 'sidebar-filter'

/** `id` of the skills page's search input, focused by the / hotkey. */
export const SKILLS_SEARCH_ID = 'skills-search'

const bare = { shift: false, ctrl: false, alt: false, meta: false } as const

/** Focuses an input when it's on screen (the sidebar is hidden below `lg`). */
function focusInput(id: string) {
  const input = document.getElementById(id)
  if (input instanceof HTMLInputElement && input.offsetParent !== null) input.focus()
}

/** Binds T to the sidebar filter. */
export function NavHotkeys() {
  useHotkey({ key: 'T', ...bare }, () => focusInput(SIDEBAR_FILTER_ID), {
    conflictBehavior: 'replace',
    // Stop the keystroke itself from being typed into the newly focused filter.
    preventDefault: true,
    meta: { name: 'Filter the sidebar', description: 'Focus the topic or author filter' },
  })

  return null
}

/** Binds / to the skills page's search while that page is mounted. */
export function useSkillsSearchHotkey() {
  useHotkey({ key: '/', ...bare }, () => focusInput(SKILLS_SEARCH_ID), {
    conflictBehavior: 'replace',
    preventDefault: true,
    meta: { name: 'Search skills', description: 'Focus the skills search' },
  })
}
