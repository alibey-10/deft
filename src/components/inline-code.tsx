/** Plain text whose `backticked` parts are set as code, for descriptions that aren't full Markdown. */
export function InlineCode({ text }: { text: string }) {
  // Every second part is what a pair of backticks holds.
  return text.split(/`([^`]+)`/).map((part, index) =>
    index % 2 ? (
      <code key={index} className="font-mono text-[0.9em]">
        {part}
      </code>
    ) : (
      part
    ),
  )
}
