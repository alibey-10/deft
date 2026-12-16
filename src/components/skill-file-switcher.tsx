import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { useHotkey } from '@tanstack/react-hotkeys'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  File02Icon,
  Folder01Icon,
  Search01Icon,
} from '@hugeicons/core-free-icons'
import { Combobox as ComboboxPrimitive } from '@base-ui/react'
import { cn } from 'cn'

import { HighlightedText } from '#/components/highlighted-text.tsx'
import { buttonVariants } from '#/components/ui/button.tsx'
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
} from '#/components/ui/combobox.tsx'

const MAIN = 'SKILL.md'
const bare = { shift: false, ctrl: false, alt: false, meta: false } as const

type FileGroup = { value: string; items: string[] }

/** Splits a path into its folder (empty at the top level) and file name. */
function splitPath(path: string) {
  const slash = path.lastIndexOf('/')
  return slash === -1
    ? { folder: '', name: path }
    : { folder: path.slice(0, slash), name: path.slice(slash + 1) }
}

/** Splits a file name into its stem and extension, so the extension can sit back visually. */
function splitExtension(name: string) {
  const dot = name.lastIndexOf('.')
  return dot <= 0 ? { stem: name, ext: '' } : { stem: name.slice(0, dot), ext: name.slice(dot) }
}

/** Groups files by folder, top-level files first, keeping the order they were listed in. */
function groupByFolder(files: string[]): FileGroup[] {
  const groups = new Map<string, string[]>()
  for (const file of files) {
    const { folder } = splitPath(file)
    const items = groups.get(folder)
    if (items) items.push(file)
    else groups.set(folder, [file])
  }
  const top = groups.get('')
  groups.delete('')
  return [
    ...(top ? [{ value: '', items: top }] : []),
    ...[...groups].map(([value, items]) => ({ value, items })),
  ]
}

const searchFor = (file: string) => (file === MAIN ? {} : { file })

/**
 * A single-row picker for skills with many files: the current file as a button that opens a
 * searchable list grouped by folder, with previous/next links to read through in order.
 */
export function SkillFileSwitcher({
  pathSlug,
  files,
  active,
}: {
  pathSlug: string
  /** Every file, SKILL.md first. */
  files: string[]
  /** The open file; SKILL.md when undefined. */
  active?: string
}) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const current = active ?? MAIN
  const index = Math.max(0, files.indexOf(current))
  const groups = groupByFolder(files)
  const { folder, name } = splitPath(current)
  const prev = files[index - 1]
  const next = files[index + 1]

  const open = (file: string | undefined) => {
    if (file && file !== current)
      void navigate({
        to: '/skills/$',
        params: { _splat: pathSlug },
        search: searchFor(file),
        // Keep the reader's place: switching files shouldn't jump back to the top.
        resetScroll: false,
      })
  }
  useHotkey({ key: '[', ...bare }, () => open(prev), {
    enabled: !!prev,
    meta: { name: 'Previous file', description: 'Open the previous file of this skill' },
  })
  useHotkey({ key: ']', ...bare }, () => open(next), {
    enabled: !!next,
    meta: { name: 'Next file', description: 'Open the next file of this skill' },
  })

  return (
    <nav aria-label="Skill files" className="mb-8 flex items-center gap-3 border-b pb-3">
      <Combobox
        items={groups}
        value={current}
        onValueChange={(file: string | null) => open(file ?? undefined)}
        onInputValueChange={setQuery}
      >
        <ComboboxTrigger
          aria-label={`Current file: ${current}. Switch file`}
          className={cn(
            buttonVariants({ variant: 'outline', size: 'sm' }),
            'min-w-0 justify-start',
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            <HugeiconsIcon
              icon={File02Icon}
              strokeWidth={1.75}
              className="size-3.5 text-muted-foreground"
              aria-hidden
            />
            <span className="truncate font-mono text-xs font-normal">
              {folder && (
                <span className="text-muted-foreground">
                  {folder}
                  <span className="mx-1 opacity-50">/</span>
                </span>
              )}
              {name}
            </span>
          </span>
        </ComboboxTrigger>

        <ComboboxContent className="w-[min(22rem,calc(100vw-2rem))]">
          <div className="flex items-center gap-2 border-b px-3">
            <HugeiconsIcon
              icon={Search01Icon}
              strokeWidth={1.75}
              className="size-3.5 shrink-0 text-muted-foreground"
              aria-hidden
            />
            <ComboboxPrimitive.Input
              placeholder={`Search ${files.length} files`}
              aria-label="Search files"
              className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/80"
            />
          </div>

          <ComboboxEmpty>
            <span className="px-4 py-6 text-balance">
              No files match <span className="text-foreground">“{query.trim()}”</span>
            </span>
          </ComboboxEmpty>

          <ComboboxList>
            {(group: FileGroup) => (
              <ComboboxGroup
                key={group.value || '.'}
                items={group.items}
                className="not-first:mt-1.5"
              >
                {group.value && (
                  <ComboboxLabel>
                    <span className="flex items-center gap-1.5">
                      <HugeiconsIcon
                        icon={Folder01Icon}
                        strokeWidth={1.75}
                        className="size-3.5"
                        aria-hidden
                      />
                      <span className="truncate font-mono">{group.value}</span>
                      <span className="ml-auto pl-2 tabular-nums opacity-70">
                        {group.items.length}
                      </span>
                    </span>
                  </ComboboxLabel>
                )}
                <ComboboxCollection>
                  {(file: string) => (
                    <ComboboxItem key={file} value={file} showIndicator={false}>
                      <FileRow file={file} query={query} nested={!!group.value} />
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
              </ComboboxGroup>
            )}
          </ComboboxList>

          <div className="flex items-center gap-4 border-t px-3 py-2 text-xs text-muted-foreground">
            <Hint keys={['↑', '↓']}>Move</Hint>
            <Hint keys={['Enter']}>Open</Hint>
            <Hint keys={['Esc']}>Close</Hint>
          </div>
        </ComboboxContent>
      </Combobox>

      <div className="ml-auto flex shrink-0 items-center gap-3">
        <span className="text-xs text-muted-foreground tabular-nums max-sm:hidden">
          <span className="text-foreground">{index + 1}</span> / {files.length}
        </span>
        <div className="flex">
          <StepLink pathSlug={pathSlug} file={prev} label="Previous file" hotkey="[" side="start">
            <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden />
          </StepLink>
          <StepLink pathSlug={pathSlug} file={next} label="Next file" hotkey="]" side="end">
            <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden />
          </StepLink>
        </div>
      </div>
    </nav>
  )
}

function FileRow({ file, query, nested }: { file: string; query: string; nested: boolean }) {
  const { stem, ext } = splitExtension(splitPath(file).name)
  return (
    <span className={cn('flex min-w-0 flex-1 items-center gap-2', nested && 'ml-4')}>
      {/* The selected file is marked by a redline bar, the site's colour for active states. */}
      <span
        aria-hidden
        className="absolute inset-y-1.5 left-0 hidden w-0.5 rounded-full bg-redline in-data-[selected]:block"
      />
      <HugeiconsIcon
        icon={File02Icon}
        strokeWidth={1.75}
        className="size-3.5 text-muted-foreground in-data-[selected]:text-redline"
        aria-hidden
      />
      <span className="truncate font-mono text-xs text-muted-foreground in-data-highlighted:text-foreground in-data-[selected]:font-medium in-data-[selected]:text-foreground">
        <HighlightedText text={stem} query={query} />
        <span className="opacity-60">{ext}</span>
      </span>
    </span>
  )
}

function Hint({ keys, children }: { keys: string[]; children: ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="flex gap-0.5">
        {keys.map((key) => (
          <kbd
            key={key}
            className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded border bg-muted/60 px-1 font-sans text-[0.6875rem] leading-none"
          >
            {key}
          </kbd>
        ))}
      </span>
      {children}
    </span>
  )
}

function StepLink({
  pathSlug,
  file,
  label,
  hotkey,
  side,
  children,
}: {
  pathSlug: string
  file?: string
  label: string
  hotkey: string
  side: 'start' | 'end'
  children: ReactNode
}) {
  const className = cn(
    buttonVariants({ variant: 'outline', size: 'icon-sm' }),
    'text-muted-foreground hover:text-foreground focus-visible:z-10',
    side === 'start' ? 'rounded-r-none' : '-ml-px rounded-l-none',
  )
  if (!file)
    return (
      <span
        aria-disabled="true"
        aria-label={label}
        className={cn(className, 'pointer-events-none opacity-40')}
      >
        {children}
      </span>
    )
  return (
    <Link
      to="/skills/$"
      params={{ _splat: pathSlug }}
      search={searchFor(file)}
      resetScroll={false}
      aria-label={`${label}: ${file}`}
      aria-keyshortcuts={hotkey}
      title={`${label} (${hotkey}): ${file}`}
      className={className}
    >
      {children}
    </Link>
  )
}
