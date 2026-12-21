import { createIsomorphicFn, createServerFn } from '@tanstack/react-start'
import { getCookie, setCookie } from '@tanstack/react-start/server'
import { z } from 'zod'

const storageKey = 'app-theme'

const themeSchema = z.union([z.literal('light'), z.literal('dark')])
export type Theme = z.infer<typeof themeSchema>

function parseTheme(value: string | undefined): Theme {
  const result = themeSchema.safeParse(value)
  return result.success ? result.data : 'light'
}

/**
 * The saved theme. The root route reads it before every navigation and preload, so the browser
 * reads its own cookie rather than waiting on the server for it.
 */
export const getTheme = createIsomorphicFn()
  .server((): Theme => parseTheme(getCookie(storageKey)))
  .client((): Theme =>
    parseTheme(
      document.cookie
        .split('; ')
        .find((cookie) => cookie.startsWith(`${storageKey}=`))
        ?.slice(storageKey.length + 1),
    ),
  )

export const setThemeServerFn = createServerFn({ method: 'POST' })
  .validator((data: Theme) => {
    const result = themeSchema.safeParse(data)
    if (!result.success) {
      throw new Error('Invalid theme')
    }
    return result.data
  })
  .handler(({ data }) => {
    setCookie(storageKey, data, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
    })
  })
