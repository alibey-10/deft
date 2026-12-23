import type { CSSProperties, ReactNode } from 'react'

/**
 * Pairs that sit too far apart once each letter is its own box, which turns kerning off. In em,
 * read off the font itself.
 */
const KERN: Record<string, number> = { Ta: -0.092, Ty: -0.064, Pe: -0.029 }

/** What some words need drawn around them. The rest act with their letters alone. */
const PROPS: Record<string, ReactNode> = {
  accessibility: (
    <>
      <b data-part="badge" data-when="before">
        Fails AA
      </b>
      <b data-part="badge" data-when="after">
        Passes AAA
      </b>
    </>
  ),
  craft: <span data-part="guide" />,
  typography: (
    <>
      <span data-part="guide" data-at="cap" />
      <span data-part="guide" data-at="x" />
      <span data-part="guide" data-at="base" />
      <span data-part="guide" data-at="descender" />
    </>
  ),
  interaction: (
    <svg data-part="cursor" viewBox="0 0 24 24">
      <path d="M4 2.5 20.5 10l-7 2.3-3 7z" />
    </svg>
  ),
  taste: <span data-part="line" />,
}

/** Topics whose word does what it says. Any other gets the selection frame. */
export const ACTS = new Set([
  ...Object.keys(PROPS),
  'visual',
  'motion',
  'color',
  'systems',
  'performance',
  'threejs',
  'react',
])

/**
 * One topic, set as display type that performs its own meaning while it is `on`: Motion moves,
 * Craft straightens a crooked letter, React flashes its re-renders. Each act is a few keyframes
 * in styles/home-topics.css, and every one of them ends on the plain word.
 */
export function TopicWord({ slug, label, on }: { slug: string; label: string; on: boolean }) {
  const acts = ACTS.has(slug)
  return (
    <span data-slot="topic-word" data-act={acts ? slug : 'frame'} data-on={on || undefined}>
      <span className="sr-only">{label}</span>
      <span aria-hidden data-part="letters">
        {acts
          ? label.split('').map((letter, index) => {
              const kern = KERN[letter + (label[index + 1] ?? '')]
              return (
                <i
                  key={index}
                  style={
                    {
                      '--i': index,
                      '--n': label.length - 1,
                      ...(kern && { marginRight: `${kern}em` }),
                    } as CSSProperties
                  }
                >
                  {letter}
                </i>
              )
            })
          : label}
      </span>
      {slug === 'taste' && (
        <span aria-hidden data-part="generic">
          Taste ✨
        </span>
      )}
      {acts && PROPS[slug] && (
        <span aria-hidden data-part="props">
          {PROPS[slug]}
        </span>
      )}
    </span>
  )
}
