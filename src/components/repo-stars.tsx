import { HugeiconsIcon } from '@hugeicons/react'
import { StarIcon } from '@hugeicons/core-free-icons'

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
const full = new Intl.NumberFormat('en')

/** A repo's star count, linked to the repo. Above a row's stretched link, so it stays clickable. */
export function RepoStars({ user, repo, stars }: { user: string; repo: string; stars: number }) {
  return (
    <a
      href={`https://github.com/${user}/${repo}`}
      target="_blank"
      rel="noreferrer"
      title={`${full.format(stars)} stars on ${user}/${repo}`}
      aria-label={`${full.format(stars)} GitHub stars`}
      className="relative z-10 inline-flex shrink-0 items-center gap-1 font-mono text-[0.8125rem] font-normal text-muted-foreground tabular-nums transition-colors hover:text-foreground"
    >
      <HugeiconsIcon icon={StarIcon} aria-hidden className="size-3.5" />
      {compact.format(stars)}
    </a>
  )
}
