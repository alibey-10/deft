import { HugeiconsIcon } from '@hugeicons/react'
import { Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons'

import { Button } from '#/components/ui/button.tsx'
import { useCopyToClipboard } from '#/hooks/use-copy-to-clipboard.ts'

/** Something to say to an agent: a few lines of plain text with a copy button. */
export function CopyPrompt({ children }: { children: string }) {
  const { copied, copy } = useCopyToClipboard()

  return (
    <div className="flex items-start gap-3 rounded-lg border bg-card py-3 pr-3 pl-4">
      <p className="min-w-0 flex-1 py-0.5 text-[0.9375rem] leading-relaxed wrap-anywhere whitespace-pre-line text-pretty text-reading">
        {children}
      </p>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => copy(children)}
        aria-label={copied ? 'Copied' : 'Copy prompt'}
      >
        <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} aria-hidden />
      </Button>
      <span className="sr-only" aria-live="polite">
        {copied ? 'Copied to clipboard' : ''}
      </span>
    </div>
  )
}
