import { getRequestHeader } from '@tanstack/react-start/server'

import { extractClientIp, hashClientIp } from '#/lib/client-ip.ts'
import { parseRawUrl, parseSkillUrl, repoKey } from '../../convex/githubUrls.ts'
import { fileKey, slugFromPath } from '../../convex/skillDiscoveryRules.ts'

/**
 * Shared secret authenticating submission requests from the TanStack Start server to Convex.
 * Uses `SUBMIT_TOKEN` when set, falling back to `ADMIN_TOKEN` so existing deployments don't
 * require a new env var.
 */
export function getSubmitSecret(): string | null {
  return process.env.SUBMIT_TOKEN || process.env.ADMIN_TOKEN || null
}

/**
 * Derives a deterministic, non-PII SHA-256 key from the caller's IP address for rate limiting.
 */
export function getSubmitClientKey(pepper: string): Promise<string> {
  return hashClientIp(extractClientIp(getRequestHeader), pepper)
}

/**
 * The listed skill a pasted link points at, or null. Tries the page paths approval would have given
 * it (`<user>/<slug>`, then `<user>/<repo>/<slug>`) and accepts only the same SKILL.md, ignoring
 * branch and casing. Anything subtler, such as a renamed repo or a copy, is left to `submit`.
 */
export async function findListedSkill(
  url: string,
  getSource: (pathSlug: string) => Promise<{ name: string; rawUrl: string } | null>,
) {
  const pasted = parseSkillUrl(url)
  if (!pasted) return null
  const { owner, repo, path } = pasted
  const user = owner.toLowerCase()
  const slug = slugFromPath(path, repo)
  const wanted = fileKey(repoKey(owner, repo), path)
  for (const pathSlug of [`${user}/${slug}`, `${user}/${repo.toLowerCase()}/${slug}`]) {
    const source = await getSource(pathSlug)
    const file = source && parseRawUrl(source.rawUrl)
    if (file && fileKey(repoKey(file.owner, file.repo), file.path) === wanted)
      return { name: source.name, pathSlug }
  }
  return null
}
