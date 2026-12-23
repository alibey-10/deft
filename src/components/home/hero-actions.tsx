import { cn } from 'cn'
import { Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { GithubIcon } from '@hugeicons/core-free-icons'

import { buttonVariants } from '#/components/ui/button.tsx'

/** The hero's two buttons: the site's own, at the size of the closing section's. */
export function HeroActions() {
  return (
    <div className="mt-[clamp(1.75rem,5svh,2.75rem)] flex items-center gap-2">
      <Link to="/skills" className={cn(buttonVariants(), 'h-12 px-5 text-base')}>
        Browse all skills
      </Link>
      <a
        href="https://github.com/alibey-10/deft"
        target="_blank"
        rel="noreferrer"
        className={cn(buttonVariants({ variant: 'ghost' }), 'h-12 gap-2 px-4 text-base')}
      >
        <HugeiconsIcon icon={GithubIcon} aria-hidden strokeWidth={1.75} className="size-5" />
        <span>
          <span className="max-sm:sr-only">View on </span>GitHub
        </span>
      </a>
    </div>
  )
}
