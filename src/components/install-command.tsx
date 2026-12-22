import { cn } from 'cn'
import { HugeiconsIcon } from '@hugeicons/react'
import { Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons'

import { Button } from '#/components/ui/button.tsx'
import { useCopyToClipboard } from '#/hooks/use-copy-to-clipboard.ts'

/** Single-line shell command (or any one-line value, with `prompt=""`) with a copy button. */
export function InstallCommand({
  command,
  prompt = '$',
  copyLabel = 'Copy command',
  className,
}: {
  command: string
  prompt?: string
  copyLabel?: string
  className?: string
}) {
  const { copied, copy } = useCopyToClipboard()

  return (
    <div
      className={cn(
        'flex h-12 min-w-0 items-center gap-3 rounded-lg bg-slab pr-1.5 pl-4 text-slab-foreground ring-1 ring-transparent ring-inset dark:ring-border',
        className,
      )}
    >
      {prompt && (
        <span aria-hidden className="shrink-0 font-mono text-sm text-redline select-none">
          {prompt}
        </span>
      )}
      <code className="min-w-0 flex-1 overflow-x-auto font-mono text-[0.8125rem] whitespace-nowrap [scrollbar-width:none]">
        {command}
      </code>
      <Button
        variant="slab"
        size="icon-sm"
        onClick={() => copy(command)}
        aria-label={copied ? 'Copied' : copyLabel}
      >
        <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} aria-hidden />
      </Button>
      <span className="sr-only" aria-live="polite">
        {copied ? 'Copied to clipboard' : ''}
      </span>
    </div>
  )
}
