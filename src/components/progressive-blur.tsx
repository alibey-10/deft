import { motion, type HTMLMotionProps } from 'motion/react'
import { cn } from 'cn'

/**
 * A progressive blur: whatever is behind it is blurred more the closer it is to one edge. One
 * blur can't ramp smoothly, so six stacked layers double in strength (0.5px to 16px), each masked
 * to its own slice of the box. `toward` is the strong edge.
 *
 * Scale the whole ramp with the `--strength` CSS variable (0 to 1, default 1). Don't fade it with
 * opacity: an opacity below 1 on it or an ancestor cuts the backdrop-filter off from the page.
 */
export function ProgressiveBlur({
  toward = 'top',
  className,
  ...props
}: { toward?: 'top' | 'bottom' } & HTMLMotionProps<'div'>) {
  return (
    <motion.div
      aria-hidden
      data-toward={toward}
      className={cn('progressive-blur pointer-events-none', className)}
      {...props}
    >
      <div />
      <div />
      <div />
      <div />
      <div />
      <div />
    </motion.div>
  )
}
