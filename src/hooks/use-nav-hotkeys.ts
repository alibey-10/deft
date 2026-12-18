import { useHotkey } from '@tanstack/react-hotkeys'

/** `id` of the sidebar's filter input, focused by the / hotkey. */
export const SIDEBAR_FILTER_ID = 'sidebar-filter'

const bare = { shift: false, ctrl: false, alt: false, meta: false } as const

/** Focuses the sidebar filter when it's on screen (the sidebar is hidden below `lg`). */
function focusSidebarFilter() {
  const input = document.getElementById(SIDEBAR_FILTER_ID)
  if (input instanceof HTMLInputElement && input.offsetParent !== null) input.focus()
}

/** Binds / to the sidebar filter. */
export function NavHotkeys() {
  useHotkey({ key: '/', ...bare }, focusSidebarFilter, {
    conflictBehavior: 'replace',
    // Stop the keystroke itself from being typed into the newly focused filter.
    preventDefault: true,
    meta: { name: 'Filter the sidebar', description: 'Focus the topic or author filter' },
  })

  return null
}
