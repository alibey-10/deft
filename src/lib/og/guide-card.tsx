import { guideOrigin, savedAs, type BrandGuide } from '#/data/brand-guides.ts'
import {
  drawAvatar,
  drawCredit,
  drawFile,
  drawFrame,
  drawPaper,
  drawTitle,
  FRAME_LINE,
  INK,
  READING,
  RULE,
} from '#/lib/og/card-parts.tsx'
import {
  fitGuideTitle,
  SHEET_TEXT_WIDTH,
  SHEET_TITLE_SIZE,
  sheetText,
} from '#/lib/og/guide-card-text.ts'
import type { Block } from '#/lib/og/skill-card-text.ts'

export type GuideCard = {
  guide: BrandGuide
  /** Data URL. Without one, the brand's initial stands in. */
  logo?: string
  excerpt: Block[]
}

/**
 * The link preview of a brand's guide: what it is and the site it's from, beside the opening of the
 * file. Only the logo has the brand's colors, so the card doesn't look like the brand made it.
 */
export const guideCard = ({ guide, logo, excerpt }: GuideCard) =>
  drawPaper([
    drawTitle({
      ...fitGuideTitle(guide),
      credit: drawCredit(
        drawAvatar({ image: logo, name: guide.brand, size: 60, ring: true }),
        `From ${guideOrigin(guide)}`,
      ),
    }),
    drawFile(savedAs(guide), excerpt),
  ])

const SHEET_PADDING = 24
const SHEET_WIDTH = SHEET_TEXT_WIDTH + 2 * SHEET_PADDING

/** The sheets on the list page's card, in two columns that run off it. The first one is framed. */
const SHEETS = [
  { slug: 'clerk', left: 638, top: 127, height: 286 },
  { slug: 'mintlify', left: 638, top: 437, height: 330 },
  { slug: 'nuxt', left: 900, top: -160, height: 300 },
  { slug: 'linear', left: 900, top: 164, height: 306 },
  { slug: 'assistant-ui', left: 900, top: 494, height: 306 },
]
export const sheetSlugs = SHEETS.map(({ slug }) => slug)

function drawSheet({ guide, logo, excerpt }: GuideCard, inset: number) {
  const { title, text, lines } = sheetText(excerpt, guide.brand)
  return [
    <div
      key="title"
      style={{
        display: 'block',
        color: INK,
        fontSize: SHEET_TITLE_SIZE,
        fontWeight: 500,
        letterSpacing: '-0.03em',
        lineHeight: 1.12,
        lineClamp: 4,
      }}
    >
      {title}
    </div>,
    <div
      key="text"
      style={{
        display: 'block',
        marginTop: 12,
        color: READING,
        fontSize: 19,
        fontWeight: 400,
        lineHeight: 1.45,
        lineClamp: lines,
      }}
    >
      {text}
    </div>,
    <div
      key="brand"
      style={{
        position: 'absolute',
        left: inset,
        bottom: inset,
        display: 'flex',
        alignItems: 'center',
        color: INK,
        fontSize: 21,
        fontWeight: 400,
        lineHeight: 1.5,
      }}
    >
      {drawAvatar({ image: logo, name: guide.brand, size: 32, ring: true })}
      <div style={{ display: 'block', marginLeft: 10 }}>{guide.brand}</div>
    </div>,
  ]
}

/** The list page's link preview: a wall of real guides, one of them framed. */
export const guideListCard = (guides: GuideCard[]) =>
  drawPaper([
    drawTitle({
      size: 96,
      lines: ['DESIGN.md', 'examples'],
      credit: 'From Clerk, Linear, Nuxt and more',
    }),
    ...SHEETS.flatMap(({ slug, ...place }, index) => {
      const card = guides.find(({ guide }) => guide.slug === slug)
      if (!card) return []
      const box = { ...place, width: SHEET_WIDTH }
      if (index === 0) {
        const inset = SHEET_PADDING - FRAME_LINE
        return drawFrame({
          box,
          label: 'DESIGN.md',
          padding: `${inset}px`,
          children: drawSheet(card, inset),
        })
      }
      return (
        <div
          key={slug}
          style={{
            position: 'absolute',
            ...box,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            padding: SHEET_PADDING - 1.5,
            border: `1.5px solid ${RULE}`,
          }}
        >
          {drawSheet(card, SHEET_PADDING - 1.5)}
        </div>
      )
    }),
  ])
