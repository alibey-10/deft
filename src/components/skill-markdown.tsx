import { Link } from '@tanstack/react-router'

import { isRelative, SourceMarkdown } from '#/components/source-markdown.tsx'
import { dirOf } from '#/lib/skill-content.ts'
import type { RegistrySkill } from '#/lib/directory.ts'

/**
 * Renders skill markdown. Relative links to the skill's own reference files stay in-app;
 * other relative links and images resolve against the file's location on GitHub.
 */
export function SkillMarkdown({
  skill,
  markdown,
  sourceUrl,
}: {
  skill: RegistrySkill
  markdown: string
  /** Raw URL of the file being rendered, used to resolve relative paths. */
  sourceUrl: string
}) {
  const rawDir = dirOf(sourceUrl)
  const skillRawDir = dirOf(skill.rawUrl)
  const githubDir = dirOf(skill.githubUrl)
  const isGithub = skill.githubUrl.includes('github.com/') && skill.githubUrl.includes('/blob/')

  const resolve = (url: string, key: string) => {
    if (!isRelative(url)) return url
    const absoluteRaw = new URL(url, rawDir).toString()
    if (key === 'src' || !isGithub) return absoluteRaw
    // Map raw.githubusercontent.com paths back to github.com/blob for browsing.
    return absoluteRaw.startsWith(skillRawDir)
      ? githubDir + absoluteRaw.slice(skillRawDir.length)
      : absoluteRaw
  }

  return (
    <SourceMarkdown
      markdown={markdown}
      resolve={resolve}
      renderLink={(href, children) => {
        const relative = href.startsWith(githubDir)
          ? href.slice(githubDir.length).split('#')[0]
          : null
        if (!relative || (relative !== 'SKILL.md' && !skill.files?.includes(relative))) return null
        return (
          <Link
            to="/skills/$"
            params={{ _splat: skill.pathSlug }}
            search={relative === 'SKILL.md' ? {} : { file: relative }}
            className="font-medium text-primary underline underline-offset-4"
          >
            {children}
          </Link>
        )
      }}
    />
  )
}
