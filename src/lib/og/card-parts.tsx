import type { ReactNode } from 'react'

import cotton from '#/assets/og/cotton.png?inline'
import { NAME_TRACKING, NAME_WIDTH, type Block, type Word } from '#/lib/og/skill-card-text.ts'

export const CARD = { width: 1200, height: 630 }

// The light theme's values from styles.css, which the card's renderer can't read.
export const INK = '#1c2030'
const GRAPHITE = '#5b6273'
export const READING = '#3d4252'
const REDLINE_FIELD = '#e0245e'
const MUTED = '#f0f0ef'
export const RULE = '#e5e4e2'

const WORDMARK = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 2 48.5 20" width="107" height="44" fill="none" stroke="${INK}" stroke-width="2.4"><circle cx="7" cy="15" r="5"/><path d="M12 4v16"/><path d="M17.2 15H27a5 5 0 1 0-1.17 3.21"/><path d="M33.5 20V8a4 4 0 0 1 4-4h1"/><path d="M42.5 5.5V16a4 4 0 0 0 4 4h1.2"/><path d="M30.3 10h17"/></svg>`,
)}`

/** Where the frame around a file sits. It runs off the bottom of the card. */
const FILE_FRAME = { left: 677, top: 105, width: 462, height: 720 }
export const FRAME_LINE = 3
const LABEL_HEIGHT = 46
const HANDLE = 15
const TEXT_SIZE = 24

/*
 * What the link preview cards are made of. These are plain functions rather than components: Satori draws the elements itself, outside React,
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

/** The paper every card is drawn on, with the wordmark at the top left and the domain below it. */
export const drawPaper = (children: ReactNode) => (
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
    {children}
  </div>
)

/** What the card is about, halfway between the wordmark and the domain, over who it's from, if anyone. */
export const drawTitle = ({
  size,
  lines,
  credit,
}: {
  size: number
  lines: string[]
  credit?: ReactNode
}) => (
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
    {credit && (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          marginTop: 32,
          fontSize: 32,
          letterSpacing: '-0.01em',
        }}
      >
        {credit}
      </div>
    )}
  </div>
)

/** A round picture, or the name's initial without one. `ring` gives a white logo an edge on the paper. */
export const drawAvatar = ({
  image,
  name,
  size,
  ring = false,
}: {
  image?: string
  name: string
  size: number
  ring?: boolean
}) => (
  <div style={{ position: 'relative', display: 'flex', flexShrink: 0, width: size, height: size }}>
    {image ? (
      <img src={image} alt="" width={size} height={size} style={{ borderRadius: size / 2 }} />
    ) : (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: MUTED,
          color: GRAPHITE,
        }}
      >
        {name.slice(0, 1).toUpperCase()}
      </div>
    )}
    {image && ring && (
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          boxSizing: 'border-box',
          display: 'flex',
          width: size,
          height: size,
          border: '1.5px solid rgba(28, 32, 48, 0.14)',
          borderRadius: size / 2,
        }}
      />
    )}
  </div>
)

/** An avatar and the name beside it, cut off where the frame starts. */
export const drawCredit = (avatar: ReactNode, text: string) => (
  <div style={{ display: 'flex', alignItems: 'center' }}>
    {avatar}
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
      {text}
    </div>
  </div>
)

type Box = { left: number; top: number; width: number; height: number }

/**
 * The selection frame. A label is its top left corner, so that corner only has a handle without
 * one. The bottom handles are only drawn when they would be on the card.
 */
export function drawFrame({
  box,
  label,
  padding = 0,
  children,
}: {
  box: Box
  label?: string
  padding?: string | number
  children?: ReactNode
}) {
  const [left, right] = [box.left, box.left + box.width - FRAME_LINE]
  const [top, bottom] = [box.top, box.top + box.height - FRAME_LINE]
  const corners = [
    ...(label ? [] : [[left, top]]),
    [right, top],
    ...(bottom < CARD.height
      ? [
          [left, bottom],
          [right, bottom],
        ]
      : []),
  ]
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, display: 'flex', ...CARD }}>
      <div
        style={{
          position: 'absolute',
          ...box,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          padding,
          overflow: 'hidden',
          border: `${FRAME_LINE}px solid ${REDLINE_FIELD}`,
          fontSize: TEXT_SIZE,
          fontWeight: 400,
          lineHeight: 1.5,
        }}
      >
        {children}
      </div>
      {label && (
        <div
          style={{
            position: 'absolute',
            left: box.left,
            top: box.top + FRAME_LINE - LABEL_HEIGHT,
            display: 'flex',
            alignItems: 'center',
            maxWidth: box.width - HANDLE,
            height: LABEL_HEIGHT,
            padding: '0 14px',
            overflow: 'hidden',
            backgroundColor: REDLINE_FIELD,
            color: '#ffffff',
            fontFamily: 'Fragment Mono',
            // From 29 characters on, a label at the usual size is wider than the frame around a file.
            fontSize: label.length > 28 ? 21 : 24,
            fontWeight: 400,
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </div>
      )}
      {corners.map(([x, y]) => (
        <div
          key={`${x} ${y}`}
          style={{
            position: 'absolute',
            left: x - (HANDLE - FRAME_LINE) / 2,
            top: y - (HANDLE - FRAME_LINE) / 2,
            display: 'flex',
            width: HANDLE,
            height: HANDLE,
            backgroundColor: REDLINE_FIELD,
          }}
        />
      ))}
    </div>
  )
}

/** The opening of a file in the selection frame, running off the bottom of the card. */
export const drawFile = (fileName: string, excerpt: Block[]) =>
  drawFrame({
    box: FILE_FRAME,
    label: fileName,
    padding: '34px 36px',
    children: excerpt.map(drawBlock),
  })
