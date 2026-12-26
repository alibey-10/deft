const ROUTING_TAIL_PATTERN =
  /\.\s+(?:Use when|Use this|Use for|Use before|Trigger(?:s|ed)?\b|Invoke when|Apply when|Strictly\b|Best used when|Ideal for when)/i

/**
 * Distills a skill's raw frontmatter description for single-line directory rows by collapsing
 * whitespace, leaving out code marks and dropping trailing agent-routing boilerplate after a real opening sentence.
 */
export function formatSkillSummary(description: string): string {
  const normalized = description.replaceAll('`', '').replace(/\s+/g, ' ').trim()
  if (!normalized) return ''

  const match = ROUTING_TAIL_PATTERN.exec(normalized)
  if (match && match.index >= 20) {
    return normalized.slice(0, match.index + 1)
  }

  return normalized
}
