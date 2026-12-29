import cotton from '#/assets/og/cotton.png?inline'
import {
  fitName,
  NAME_TRACKING,
  NAME_WIDTH,
  type Block,
  type Word,
} from '#/lib/og/skill-card-text.ts'

export const CARD = { width: 1200, height: 630 }

// The light theme's values from styles.css, which the card's renderer can't read.
const INK = '#1c2030'
const GRAPHITE = '#5b6273'
const READING = '#3d4252'
const REDLINE_FIELD = '#e0245e'
const MUTED = '#f0f0ef'

const WORDMARK = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 2 48.5 20" width="107" height="44" fill="none" stroke="${INK}" stroke-width="2.4"><circle cx="7" cy="15" r="5"/><path d="M12 4v16"/><path d="M17.2 15H27a5 5 0 1 0-1.17 3.21"/><path d="M33.5 20V8a4 4 0 0 1 4-4h1"/><path d="M42.5 5.5V16a4 4 0 0 0 4 4h1.2"/><path d="M30.3 10h17"/></svg>`,
)}`

/** Where the frame around the file sits. It runs off the bottom of the card. */
const FRAME = { left: 677, top: 105, width: 462, height: 720, line: 3 }
const LABEL_HEIGHT = 46
const HANDLE = 15
const TEXT_SIZE = 24

export type SkillCard = {
  /** With its slash, as typed in an agent. */
  name: string
  author: string
  /** Data URL. Without one, the author's initial stands in. */
  avatar?: string
  fileName: string
  excerpt: Block[]
}

/*
 * These are plain functions rather than components: Satori draws the elements itself, outside React,
 * so nothing here can use hooks (and the React compiler adds them to components). It also needs
 * `display: flex` on every element with more than one child.
 *
 * Don't clip individual words (`overflow: hidden`): clips that meet the card's bottom edge crash the
 * drawing engine. The frame already clips what runs past it.
 */

const drawWord = (word: Word, key: number) => (
  <div
    key={key}
    style={{
      display: 'block',
      maxWidth: '100%',
      marginRight: word.space ? TEXT_SIZE * 0.25 : 0,
      ...(word.code
        ? {
            alignSelf: 'center',
            boxSizing: 'border-box',
            padding: '2px 6px',
            borderRadius: 5,
            backgroundColor: MUTED,
            color: INK,
            fontFamily: 'Fragment Mono',
            fontSize: 20,
          }
        : { color: word.bold ? INK : READING, fontWeight: word.bold ? 600 : 400 }),
    }}
  >
    {word.text}
  </div>
)

function drawBlock(block: Block, index: number) {
  if (block.type === 'heading')
    return (
      <div
        key={index}
        style={{
          display: 'block',
          marginTop: index === 0 ? 0 : 14,
          marginBottom: 14,
          color: INK,
          fontSize: block.level === 1 ? 40 : 30,
          fontWeight: 500,
          letterSpacing: '-0.03em',
          lineHeight: 1.1,
        }}
      >
        {block.text}
      </div>
    )

  const words = (
    <div key="words" style={{ display: 'flex', flex: 1, flexWrap: 'wrap' }}>
      {block.words.map(drawWord)}
    </div>
  )
  if (block.type === 'text')
    return (
      <div key={index} style={{ display: 'flex', marginBottom: 16 }}>
        {words}
      </div>
    )
  return (
    <div key={index} style={{ display: 'flex', marginBottom: 8 }}>
      {block.marker ? (
        <div style={{ display: 'block', flexShrink: 0, marginRight: 10, color: READING }}>
          {block.marker}
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexShrink: 0,
            width: 7,
            height: 7,
            marginTop: 15,
            marginRight: 14,
            borderRadius: 4,
            backgroundColor: READING,
          }}
        />
      )}
      {words}
    </div>
  )
}

/** A skill's link preview: its name and author beside the opening of its file. */
export function skillCard({ name, author, avatar, fileName, excerpt }: SkillCard) {
  const { size, lines } = fitName(name)
  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        ...CARD,
        overflow: 'hidden',
        backgroundImage: `url(${cotton})`,
        backgroundSize: '256px 256px',
        color: INK,
        fontFamily: 'Hanken Grotesk',
        fontWeight: 500,
      }}
    >
      <img
        src={WORDMARK}
        alt=""
        width={107}
        height={44}
        style={{ position: 'absolute', left: 64, top: 60 }}
      />

      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 60,
          bottom: 60,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          width: NAME_WIDTH,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            fontSize: size,
            letterSpacing: `${NAME_TRACKING}em`,
            lineHeight: 1.02,
          }}
        >
          {lines.map((line) => (
            <div key={line} style={{ display: 'block', whiteSpace: 'nowrap' }}>
              {line}
            </div>
          ))}
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            marginTop: 32,
            fontSize: 32,
            letterSpacing: '-0.01em',
          }}
        >
          {avatar ? (
            <img src={avatar} alt="" width={60} height={60} style={{ borderRadius: 30 }} />
          ) : (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 60,
                height: 60,
                borderRadius: 30,
                backgroundColor: MUTED,
                color: GRAPHITE,
              }}
            >
              {author.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div
            style={{
              display: 'block',
              maxWidth: 490,
              marginLeft: 18,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {author}
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 64,
          bottom: 60,
          display: 'block',
          color: GRAPHITE,
          fontSize: 28,
          letterSpacing: '-0.01em',
          lineHeight: 1,
        }}
      >
        usedeft.dev
      </div>

      <div
        style={{
          position: 'absolute',
          left: FRAME.left,
          top: FRAME.top,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          width: FRAME.width,
          height: FRAME.height,
          padding: '34px 36px',
          overflow: 'hidden',
          border: `${FRAME.line}px solid ${REDLINE_FIELD}`,
          fontSize: TEXT_SIZE,
          fontWeight: 400,
          lineHeight: 1.5,
        }}
      >
        {excerpt.map(drawBlock)}
      </div>

      {/* The label is the frame's top left corner, so that corner has no handle. */}
      <div
        style={{
          position: 'absolute',
          left: FRAME.left,
          top: FRAME.top + FRAME.line - LABEL_HEIGHT,
          display: 'flex',
          alignItems: 'center',
          maxWidth: FRAME.width - HANDLE,
          height: LABEL_HEIGHT,
          padding: '0 14px',
          overflow: 'hidden',
          backgroundColor: REDLINE_FIELD,
          color: '#ffffff',
          fontFamily: 'Fragment Mono',
          fontSize: 24,
          fontWeight: 400,
          whiteSpace: 'nowrap',
        }}
      >
        {fileName}
      </div>
      <div
        style={{
          position: 'absolute',
          left: FRAME.left + FRAME.width - (HANDLE + FRAME.line) / 2,
          top: FRAME.top - (HANDLE - FRAME.line) / 2,
          display: 'flex',
          width: HANDLE,
          height: HANDLE,
          backgroundColor: REDLINE_FIELD,
        }}
      />
    </div>
  )
}
