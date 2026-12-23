import type { CSSProperties } from 'react'
import { Link } from '@tanstack/react-router'

import { AuthorAvatar } from '#/components/author-avatar.tsx'
import { useDirectory } from '#/lib/directory.ts'

/** A cross-section of the directory by makers developers know, one skill each. */
const SAMPLE = [
  'anthropics/frontend-design',
  'emilkowalski/apple-design',
  'cursor/unslop',
  'figma/figma-use',
  'shadcn-ui/shadcn',
  'jakubkrehel/better-typography',
  'greensock/gsap-scrolltrigger',
  'expo/expo-ui',
  'pbakaus/impeccable',
  'googlechrome/modern-web-guidance',
  'remotion-dev/remotion-best-practices',
]

/**
 * The directory itself, waiting under the generic page for the red line to uncover it. The rows
 * close up as the line passes (`--wipe`, styles/home.css). Tabbing into them clears the way first.
 */
export function HeroIndex({ onReveal }: { onReveal: () => void }) {
  const { getSkill, getAuthor } = useDirectory()
  const skills = SAMPLE.flatMap((path) => getSkill(path) ?? [])

  return (
    <ul
      data-slot="hero-index"
      aria-label="Some of the skills on Deft"
      onFocus={(event) => {
        if (event.target.matches(':focus-visible')) onReveal()
      }}
    >
      {skills.map((skill, index) => {
        const author = getAuthor(skill.sourceKey)
        return (
          <li key={skill.pathSlug} style={{ '--row': index + 1 } as CSSProperties}>
            <Link to="/skills/$" params={{ _splat: skill.pathSlug }}>
              {author && <AuthorAvatar author={author} size="base" />}
              <span data-part="name">{skill.name}</span>
              <span data-part="author">{author?.name ?? skill.user}</span>
            </Link>
          </li>
        )
      })}
      <li style={{ '--row': skills.length + 1 } as CSSProperties}>
        <Link to="/skills" data-part="rest">
          See all skills
        </Link>
      </li>
    </ul>
  )
}
