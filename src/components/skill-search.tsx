import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { cn } from 'cn'
import { useRouter } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Search01Icon } from '@hugeicons/core-free-icons'

export function SkillSearch({
  value,
  onChange,
  placeholder = 'Search skills…',
  size = 'default',
  variant = 'outline',
  hotkey,
  className,
  id,
}: {
  id?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  size?: 'default' | 'sm'
  /** `outline` is a boxed field; `underline` is a single rule, for fields that sit in a column. */
  variant?: 'outline' | 'underline'
  /** Key that focuses this field, shown at its end while it's empty. The caller binds it. */
  hotkey?: string
  className?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div
      role="search"
      onClick={(event) => {
        if ((event.target as HTMLElement).closest('button')) return
        inputRef.current?.focus()
      }}
      className={cn(
        'group/search flex w-full min-w-0 cursor-text items-center transition-[border-color,box-shadow,background-color] duration-150',
        variant === 'outline'
          ? 'rounded-lg border border-border bg-card/80 shadow-xs not-focus-within:hover:border-foreground/20 hover:bg-card focus-within:border-redline/80 focus-within:bg-card focus-within:ring-1 focus-within:ring-redline/30 dark:shadow-none'
          : // The rule thickens to 2px in redline on focus, drawn as a shadow so the text doesn't shift.
            'border-b border-border not-focus-within:hover:border-foreground/25 focus-within:border-redline focus-within:shadow-[0_1px_0_0_var(--redline)]',
        size === 'sm' ? 'h-8 gap-2 px-2.5 text-sm' : 'h-12 gap-2.5 px-4 text-base',
        className,
      )}
    >
      <HugeiconsIcon
        icon={Search01Icon}
        aria-hidden
        className={cn(
          'shrink-0 text-muted-foreground/75 transition-colors group-focus-within/search:text-foreground',
          size === 'sm' ? 'size-3.5' : 'size-4',
        )}
      />
      <input
        ref={inputRef}
        id={id}
        type="search"
        aria-label={placeholder.replace(/…$/, '')}
        aria-keyshortcuts={hotkey}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        // Escape leaves the field, so single-key hotkeys (/, T, D) work again.
        onKeyDown={(event) => {
          if (event.key === 'Escape') event.currentTarget.blur()
        }}
        className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground/75 [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
      />
      {value ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onChange('')
            inputRef.current?.focus()
          }}
          className={cn(
            'inline-flex shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-1 focus-visible:ring-redline/70 focus-visible:outline-none',
            size === 'sm' ? 'size-6' : 'size-7',
          )}
        >
          <HugeiconsIcon
            icon={Cancel01Icon}
            aria-hidden
            className={size === 'sm' ? 'size-3.5' : 'size-4'}
            strokeWidth={2}
          />
        </button>
      ) : (
        hotkey && (
          <kbd
            aria-hidden
            className="hidden h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-[4px] border border-border px-1 font-mono text-[0.6875rem] leading-none text-muted-foreground/80 select-none sm:inline-flex"
          >
            {hotkey}
          </kbd>
        )
      )}
    </div>
  )
}

/** Shared `?q=` search param validation for skill listing routes. */
export const validateSkillSearch = (search: Record<string, unknown>): { q?: string } =>
  typeof search.q === 'string' && search.q ? { q: search.q } : {}

/**
 * A `SkillSearch` whose value lives in `?q=`. The router commits a new URL in a later render, and
 * an input whose value lags its keystrokes loses the caret to the end of the text. So the field
 * holds its own text, and only takes the URL's when that changes (Back, a link).
 */
export function UrlSkillSearch({ value, onChange, ...props }: ComponentProps<typeof SkillSearch>) {
  const router = useRouter()
  const [text, setText] = useState(value)

  // `value` can be a few keystrokes behind; the router's latest location never is.
  useEffect(() => {
    setText(validateSkillSearch(router.latestLocation.search).q ?? '')
  }, [router, value])

  return (
    <SkillSearch
      {...props}
      value={text}
      onChange={(next) => {
        setText(next)
        onChange(next)
      }}
    />
  )
}
