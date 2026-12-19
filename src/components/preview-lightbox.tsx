import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from 'cn'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { PresenceGate } from '#/components/presence-gate.tsx'
import { buttonVariants } from '#/components/ui/button.tsx'
import { useModalScope } from '#/hooks/use-modal-scope.ts'
import { EASE_OUT, SPRING_LAYOUT } from '#/lib/ease.ts'

/*
 * Ported from shadbox's `PreviewLightbox` (`src/components/motion/morphing-lightbox.tsx`): the
 * same structure, focus scope, paging and shared-layout morph, restyled with Deft's tokens and
 * buttons. One addition: `aspectRatio`, which sizes the stage to its media instead of filling the
 * whole area, since Deft shows videos rather than full-page previews.
 */

export type PreviewLightboxProps = {
  open: boolean
  onClose: () => void
  /**
   * Shared-layout id matching the element the stage morphs from. `null` opens and closes without
   * a morph (after paging to another item, whose trigger isn't the one on screen).
   */
  layoutId: string | null
  caption?: string
  /** The mark before the caption, such as the author's avatar. */
  logo?: ReactNode
  /** Controls placed before the close button. */
  actions?: ReactNode
  /** Pages to the previous item; omitted disables the control. */
  onPrevious?: () => void
  /** Pages to the next item; omitted disables the control. */
  onNext?: () => void
  /** Centered under the stage. */
  footer?: ReactNode
  /** Width / height of the content. Omitted, the stage fills the area. */
  aspectRatio?: number
  className?: string
  children?: ReactNode
}

/**
 * Controls sit on the frosted sheet, where `bg-background` disappears in light
 * mode, so they take the card surface and a hairline shadow instead.
 */
export function lightboxControl(size: 'icon-lg' | 'icon-sm' | 'sm') {
  return cn(
    buttonVariants({ variant: 'outline', size }),
    'relative bg-card shadow-xs dark:shadow-none',
  )
}

const pagingControlClass = lightboxControl('icon-lg')
// Header controls are a size down from the paging arrows.
const headerControlClass = lightboxControl('icon-sm')

/** Morphs a trigger into a framed viewer with paging, over a frosted sheet of the page. */
export function PreviewLightbox({
  open,
  onClose,
  layoutId,
  caption = 'Preview',
  logo,
  actions,
  onPrevious,
  onNext,
  footer,
  aspectRatio,
  className,
  children,
}: PreviewLightboxProps) {
  const [mounted, setMounted] = useState(false)
  const portal = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion() ?? false
  useEffect(() => {
    setMounted(true)
  }, [])
  useModalScope(mounted && open, portal, panel, onClose)
  if (!mounted) return null

  // ← → page through items. A key typed into a field, or already handled, stays where it is.
  const pageWithKey = (event: React.KeyboardEvent) => {
    const page =
      event.key === 'ArrowLeft' ? onPrevious : event.key === 'ArrowRight' ? onNext : undefined
    const target = event.target as Element
    if (
      !page ||
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      target.closest('input, textarea, select, [contenteditable="true"]')
    )
      return
    event.preventDefault()
    page()
  }

  const sharedLayoutId = reduce || !layoutId ? undefined : layoutId
  const fade = { duration: reduce ? 0.1 : 0.18, ease: EASE_OUT }

  return createPortal(
    <div ref={portal}>
      <AnimatePresence>
        {open ? (
          <PresenceGate>
            {({ isPresent, gate }) => (
              <div inert={!isPresent} className="pointer-events-none fixed inset-0 z-[100]">
                <div
                  {...gate}
                  ref={panel}
                  role="dialog"
                  aria-modal="true"
                  aria-label={caption}
                  tabIndex={-1}
                  // Arrow, stage, arrow columns.
                  className={cn(
                    'relative grid h-full w-full grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-[minmax(0,1fr)] gap-x-2 p-2 outline-none sm:gap-x-4 sm:p-6',
                    className,
                  )}
                  onPointerDownCapture={(event) => {
                    const target = event.target
                    if (
                      target instanceof Element &&
                      !target.closest('button, a, input, select, textarea, [data-lightbox-content]')
                    ) {
                      event.preventDefault()
                      onClose()
                    }
                  }}
                  onKeyDown={pageWithKey}
                >
                  {/* The page shows through a frosted sheet of paper; pressing its empty space
                      closes the viewer. */}
                  <motion.div
                    aria-hidden="true"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={fade}
                    className="absolute inset-0 bg-background/60 backdrop-blur-2xl backdrop-saturate-150 dark:bg-background/80 dark:backdrop-blur-xl dark:backdrop-saturate-100"
                  />

                  <PagingButton
                    label="Previous"
                    icon={ArrowLeft01Icon}
                    column={1}
                    onClick={onPrevious}
                    fade={fade}
                  />

                  {/* The middle column is a size container: header, stage and footer share one
                      width, the stage's, which fits its aspect ratio in whatever space there is. */}
                  <div
                    className="relative col-start-2 flex min-h-0 min-w-0 flex-col items-center justify-center gap-3 sm:gap-4"
                    style={{ containerType: 'size' }}
                  >
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={fade}
                      className="flex w-full shrink-0 items-center gap-2"
                      style={columnWidth(aspectRatio)}
                    >
                      {logo ? (
                        <span data-lightbox-content="" className="flex shrink-0 items-center">
                          {logo}
                        </span>
                      ) : null}
                      <span
                        data-lightbox-content=""
                        className="min-w-0 truncate text-sm font-medium text-foreground"
                      >
                        {caption}
                      </span>
                      <div data-lightbox-content="" className="ms-auto flex items-center gap-1.5">
                        {actions}
                        <button
                          type="button"
                          aria-label="Close viewer"
                          title="Close (Esc)"
                          onClick={onClose}
                          className={headerControlClass}
                        >
                          <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3.5" />
                        </button>
                      </div>
                    </motion.div>

                    <motion.div
                      layoutId={sharedLayoutId}
                      transition={SPRING_LAYOUT}
                      initial={sharedLayoutId ? undefined : { opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={sharedLayoutId ? undefined : { opacity: 0, scale: 0.98 }}
                      data-lightbox-content=""
                      className={cn(
                        'relative w-full shrink-0 overflow-hidden rounded-xl border bg-card shadow-[0_1px_2px_rgb(28_32_48/0.05),0_24px_64px_-24px_rgb(28_32_48/0.35)] dark:shadow-[0_24px_64px_-24px_rgb(0_0_0/0.8)]',
                        !aspectRatio && 'min-h-0 flex-1',
                      )}
                      style={{ ...columnWidth(aspectRatio), aspectRatio }}
                    >
                      {children}
                    </motion.div>

                    {footer ? (
                      <motion.div
                        data-lightbox-content=""
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={fade}
                        // Only as wide as its content, so pressing beside it closes the viewer.
                        className="flex h-5 max-w-full shrink-0 items-center"
                      >
                        {footer}
                      </motion.div>
                    ) : null}
                  </div>

                  <PagingButton
                    label="Next"
                    icon={ArrowRight01Icon}
                    column={3}
                    onClick={onNext}
                    fade={fade}
                  />
                </div>
              </div>
            )}
          </PresenceGate>
        ) : null}
      </AnimatePresence>
    </div>,
    document.body,
  )
}

/**
 * The stage's width: as wide as the column allows, unless its height runs out first. The height
 * left for the stage is the column's less the header (28px), the footer (20px) and two 16px gaps.
 */
const RESERVED_HEIGHT = 80
/** Past this the stage stops growing, leaving room around it to click away. */
const MAX_STAGE_WIDTH = 1120
const columnWidth = (aspectRatio?: number) =>
  aspectRatio
    ? {
        maxWidth: `min(100cqw, ${MAX_STAGE_WIDTH}px, calc((100cqh - ${RESERVED_HEIGHT}px) * ${aspectRatio}))`,
      }
    : {}

function PagingButton({
  label,
  icon,
  column,
  onClick,
  fade,
}: {
  label: string
  icon: typeof ArrowLeft01Icon
  column: 1 | 3
  onClick?: () => void
  fade: { duration: number; ease: typeof EASE_OUT }
}) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      title={`${label} (${column === 1 ? '←' : '→'})`}
      style={{ gridColumn: column, gridRow: 1, alignSelf: 'center' }}
      disabled={!onClick}
      onClick={onClick}
      initial={{ opacity: 0 }}
      // Inline opacity overrides the disabled style, so the dim is animated here.
      animate={{ opacity: onClick ? 1 : 0.35 }}
      exit={{ opacity: 0 }}
      transition={fade}
      className={pagingControlClass}
    >
      <HugeiconsIcon icon={icon} aria-hidden className="size-4" />
    </motion.button>
  )
}
