import {
  CARD,
  drawAvatar,
  drawFrame,
  drawPaper,
  drawTitle,
  INK,
  RULE,
} from '#/lib/og/card-parts.tsx'
import { WHEEL_ROW, wheelRow } from '#/lib/og/wheel.ts'

export type WheelSkill = {
  pathSlug: string
  /** With its slash, as typed in an agent. */
  name: string
  author: string
  /** Data URL. Without one, the author's initial stands in. */
  avatar?: string
}

/** The skill at the front of the wheel, in the frame. */
export const FRONT_SLUG = 'anthropics/frontend-design'

/**
 * The skills above and below it, from the front of the wheel outwards. No author is on it twice.
 * The wheel shows five on each side; the rest stand in for any that leave the directory.
 */
export const SLUGS_ABOVE = [
  'pbakaus/animate',
  'nutlope/hallmark',
  'jakubkrehel/better-typography',
  'emilkowalski/ui-research',
  'zeke/swiss-design',
  'ibelick/skills/improve-ui',
]
export const SLUGS_BELOW = [
  'pasqualevitiello/plotter',
  'leonxlnx/taste-skill',
  'benjitaylor/stageshow',
  'vercel-labs/web-design-guidelines',
  'shadcn/improve',
  'greensock/gsap-core',
]
/** How many of them the wheel has room for on each side. */
export const WHEEL_SIDE = 5

/** As wide as the frame, whose right edge is on the card's margin. */
const WHEEL = { left: 650, width: 486 }
const HAIRLINE = 1.5

function drawRow({ pathSlug, name, author, avatar }: WheelSkill, place: number) {
  const row = wheelRow(place)
  if (!row) return null
  return (
    <div
      key={pathSlug}
      style={{
        position: 'absolute',
        ...WHEEL,
        top: CARD.height / 2 + row.y - WHEEL_ROW / 2,
        display: 'flex',
        alignItems: 'center',
        height: WHEEL_ROW,
        padding: '0 22px',
        opacity: row.opacity,
        transform: `scaleX(${row.scaleX}) scaleY(${row.scaleY})`,
        fontSize: 42,
        letterSpacing: '-0.035em',
        lineHeight: 1,
      }}
    >
      {drawAvatar({ image: avatar, name: author, size: 50, ring: true })}
      <div style={{ display: 'block', marginLeft: 18, color: INK, whiteSpace: 'nowrap' }}>
        {name}
      </div>
      {/* On the side facing away from the front row, whose own edges are the frame. */}
      {place !== 0 && (
        <div
          style={{
            position: 'absolute',
            left: 14,
            top: place < 0 ? 0 : WHEEL_ROW - HAIRLINE,
            display: 'flex',
            width: WHEEL.width - 28,
            height: HAIRLINE,
            backgroundColor: RULE,
          }}
        />
      )}
    </div>
  )
}

/**
 * The list page's link preview: the page's headline beside its list, turned like a picker's wheel.
 * `above` and `below` start at the front.
 */
export const skillListCard = ({
  front,
  above,
  below,
}: {
  front: WheelSkill
  above: WheelSkill[]
  below: WheelSkill[]
}) =>
  drawPaper([
    drawTitle({ size: 96, lines: ['Design skills', 'for coding', 'agents'] }),
    ...above.map((skill, index) => drawRow(skill, -index - 1)),
    ...below.map((skill, index) => drawRow(skill, index + 1)),
    drawRow(front, 0),
    drawFrame({ box: { ...WHEEL, top: (CARD.height - WHEEL_ROW) / 2, height: WHEEL_ROW } }),
  ])
