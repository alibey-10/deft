import type { CSSProperties, ReactNode } from 'react'

import type { Rule } from '#/lib/design-md-scan.ts'

/** The screens in order, by what the dots call them. */
export const vesperScreens = ['Booking', 'Ticket', 'On board'] as const

/** Picks the plain words or the sales talk, depending on the voice rule. */
type Say = (plain: string, slop: string) => string
type Screen = { rules: readonly Rule[]; say: Say }

/**
 * A screen of an app for a made-up night train, the exhibit beside the corrected text on
 * /design-md. For each rule it isn't given it falls back to what an agent does unprompted: cards
 * for everything, a new font per box, purple gradients, emoji and sales talk. Each screen falls
 * back in its own way, because nothing tells the agent what the last one looked like.
 */
export function VesperScreen({
  name,
  rules,
}: {
  name: (typeof vesperScreens)[number]
  rules: readonly Rule[]
}) {
  const Screen = { Booking, Ticket, 'On board': OnBoard }[name]
  return <Screen rules={rules} say={(plain, slop) => (rules.includes('voice') ? plain : slop)} />
}

const taken = new Set([2, 3, 5, 8, 9, 12, 15, 17, 18])

function Booking({ rules, say }: Screen) {
  return (
    <Frame
      name="booking"
      rules={rules}
      brand={say('Vesper', '🌙 Vesper')}
      badge={say('', '✨ AI-powered travel')}
      title={say('Paris to Vienna', 'Your dream journey awaits')}
      note={say('Friday night, one traveler', 'Seamless, next-level overnight travel 🚀')}
    >
      {rules.includes('layout') ? (
        <Journey
          from={{ time: '19:12', place: 'Paris Est' }}
          middle="14 h 14 min"
          to={{ time: '09:26', place: 'Vienna' }}
        />
      ) : (
        <Cards
          cards={[
            [say('Departs', '🚀 Departure'), '19:12', 'Paris Est'],
            [say('Travel time', '⏱️ Duration'), '14h 14m', '3 stops'],
            [say('Arrives', '🎯 Arrival'), '09:26', 'Vienna'],
          ]}
        />
      )}
      <div data-part="car">
        <span>{say('Car 12', '🛏️ Pick your perfect berth!')}</span>
        <div>
          {Array.from({ length: 20 }, (_, i) => i + 1).map((berth) => (
            <i
              key={berth}
              data-berth={berth === 14 ? 'yours' : taken.has(berth) ? 'taken' : 'free'}
            >
              {berth}
            </i>
          ))}
        </div>
      </div>
      <Actions
        title={say('Berth 14, lower', '🎉 Great choice! Berth 14')}
        note={say('Breakfast at 08:30', 'Hurry, selling out fast 🔥')}
        price="€89"
        action={say('Book berth 14', 'Get started now ✨')}
        yours
      />
    </Frame>
  )
}

function Ticket({ rules, say }: Screen) {
  return (
    <Frame
      name="ticket"
      rules={rules}
      brand={say('Vesper', 'Vesper.ai ⚡')}
      badge={say('', '🎊 Congratulations')}
      title={say('Your ticket', 'You’re all set, superstar!')}
      note={say('Friday night, one traveler', 'Adventure is calling your name 🌍')}
    >
      {rules.includes('layout') ? (
        <>
          <div data-part="pass">
            <p>
              <b>19:12</b>
              <span>Paris Est, platform 4</span>
            </p>
            <Code />
          </div>
          {/* Where to stand on the platform: the whole train, with one car marked. */}
          <div data-part="train">
            <span>{say('Car 12 stops in section D', '🚃 Your ride is almost here!')}</span>
            <div>
              {Array.from({ length: 14 }, (_, i) => i + 1).map((car) => (
                <i key={car} data-berth={car === 12 ? 'yours' : 'taken'}>
                  {car}
                </i>
              ))}
            </div>
            <p>
              <span>A</span>
              <span>B</span>
              <span>C</span>
              <span>D</span>
            </p>
          </div>
        </>
      ) : (
        <>
          <Cards
            cards={[
              [say('Platform', '📍 Platform'), '4', 'Section D'],
              [say('Berth', '😴 Your berth'), '14', 'Car 12'],
              [say('Departs', '⏰ Blast off'), '19:12', 'Paris Est'],
            ]}
          />
          <Code />
        </>
      )}
      <Actions
        title={say('Berth 14, lower', '🛏️ Berth 14 is all yours!')}
        note={say('Doors close at 19:07', 'Don’t be late, bestie ⏳')}
        action={say('Save ticket', 'Share the magic 💫')}
      />
    </Frame>
  )
}

const breakfasts = [
  { plain: 'Bread, butter and jam', slop: '🥐 Croissant bliss' },
  { plain: 'Yogurt and berries', slop: '🫐 Power bowl' },
  { plain: 'Eggs and tomato', slop: '🍳 Protein boost' },
]

function OnBoard({ rules, say }: Screen) {
  return (
    <Frame
      name="on-board"
      rules={rules}
      brand={say('Vesper', 'VESPER 🚄')}
      badge={say('', '🟢 Live tracking')}
      title={say('On the way to Vienna', 'Sit back, relax, unwind')}
      note={say('On time', 'Your journey, reimagined 💜')}
    >
      {rules.includes('layout') ? (
        <Journey
          from={{ time: '19:12', place: 'Paris Est' }}
          middle="Munich in 22 min"
          to={{ time: '09:26', place: 'Vienna' }}
          now={50}
        />
      ) : (
        <Cards
          cards={[
            [say('Now', '📡 Right now'), '02:18', 'Augsburg'],
            [say('Next stop', '🔜 Up next'), '02:40', 'Munich'],
            [say('Arrives', '🏁 Finish'), '09:26', 'Vienna'],
          ]}
        />
      )}
      <div data-part="menu">
        <span>{say('Breakfast', '😋 Fuel your morning!')}</span>
        <ul>
          {breakfasts.map(({ plain, slop }, i) => (
            <li key={plain} data-chosen={i === 1 || undefined}>
              <i />
              {say(plain, slop)}
            </li>
          ))}
        </ul>
      </div>
      <Actions
        title={say('To berth 14 at 08:30', '🎁 Delivered to berth 14')}
        note={say('Included in your ticket', 'Totally free, no catch 🙌')}
        action={say('Order breakfast', 'Treat yourself 🥐')}
      />
    </Frame>
  )
}

/** What every screen shares: the bar, a title with a note, and the state of each rule. */
function Frame({
  name,
  rules,
  brand,
  badge,
  title,
  note,
  children,
}: {
  name: string
  rules: readonly Rule[]
  brand: string
  badge: string
  title: string
  note: string
  children: ReactNode
}) {
  const on = (rule: Rule) => (rules.includes(rule) ? 'on' : 'off')
  return (
    <div
      data-slot="vesper"
      data-screen={name}
      data-layout={on('layout')}
      data-type={on('type')}
      data-color={on('color')}
    >
      <div data-part="bar">
        <b>{brand}</b>
        <span>Trips</span>
        <span>Stations</span>
        <i>{rules.includes('voice') ? 'AM' : '👋'}</i>
      </div>
      <div data-part="title">
        {badge && <em>{badge}</em>}
        <strong>{title}</strong>
        <span>{note}</span>
      </div>
      {children}
    </div>
  )
}

/** The line at the bottom: what it's about, and one button. */
function Actions({
  title,
  note,
  price,
  action,
  yours,
}: {
  title: string
  note: string
  price?: string
  action: string
  /** The button is about your berth, the one thing yellow is for. */
  yours?: boolean
}) {
  return (
    <div data-part="actions">
      <p>
        <b>{title}</b>
        <span>{note}</span>
      </p>
      {price && <strong>{price}</strong>}
      <u data-yours={yours}>{action}</u>
    </div>
  )
}

/** The sky over the trip, an hour to a block, from dusk in Paris to morning in Vienna. */
const sky = [
  '#f0a35e',
  '#d9706a',
  '#8f5285',
  '#4d3f80',
  '#2f3672',
  '#26306a',
  '#222b62',
  '#222b62',
  '#26306a',
  '#33407c',
  '#53639b',
  '#8791b8',
  '#d9b3a0',
  '#f6d59a',
  '#ffe9b8',
]

/** How far along the trip each stop is, in percent of its time. */
const stops = [
  { name: 'Strasbourg', at: 20 },
  { name: 'Munich', at: 52 },
  { name: 'Salzburg', at: 75 },
]

/**
 * What's behind the screens, over the full width. With the color rule it's the train's night, and
 * the hours of the trip stand along the bottom. Without it, it's the usual purple gradient.
 */
export function VesperBackdrop({ rules }: { rules: readonly Rule[] }) {
  return (
    <div data-slot="vesper-backdrop" data-color={rules.includes('color') ? 'on' : 'off'}>
      {rules.includes('color') &&
        sky.map((color, i) => <i key={i} style={{ background: color }} />)}
    </div>
  )
}

const at = (percent: number) => ({ '--at': `${percent}%` }) as CSSProperties

type Moment = { time: string; place: string }

/** The trip as one line through the night. */
function Journey({
  from,
  middle,
  to,
  now,
}: {
  from: Moment
  middle: string
  to: Moment
  /** Where the train is, in percent. What's behind it fades. */
  now?: number
}) {
  return (
    <div data-part="journey">
      <div data-part="times">
        <p>
          <b>{from.time}</b>
          <span>{from.place}</span>
        </p>
        <span>{middle}</span>
        <p>
          <b>{to.time}</b>
          <span>{to.place}</span>
        </p>
      </div>
      <div data-part="sky">
        {sky.map((color, i) => (
          <i key={i} style={{ background: color }} />
        ))}
        {now !== undefined && <s style={at(now)} />}
      </div>
      <div data-part="stops">
        {stops.map((stop) => (
          <span key={stop.name} style={at(stop.at)}>
            {stop.name}
          </span>
        ))}
      </div>
    </div>
  )
}

/** The same facts as the usual three cards. */
function Cards({ cards }: { cards: [label: string, value: string, note: string][] }) {
  return (
    <div data-part="cards">
      {cards.map(([label, value, note]) => (
        <p key={note}>
          <span>{label}</span>
          <b>{value}</b>
          <span>{note}</span>
        </p>
      ))}
    </div>
  )
}

const CODE_SIZE = 19

/** Something that looks like a ticket code: rings in the middle, scatter around them. */
const codePath = Array.from({ length: CODE_SIZE * CODE_SIZE }, (_, i) => {
  const x = i % CODE_SIZE
  const y = Math.floor(i / CODE_SIZE)
  const ring = Math.max(Math.abs(x - 9), Math.abs(y - 9))
  const filled = ring <= 4 ? ring % 2 === 0 : (x * 7 + y * 13 + x * y * 3) % 5 < 2
  return filled ? `M${x} ${y}h1v1h-1z` : ''
}).join('')

function Code() {
  return (
    <svg
      data-part="code"
      viewBox={`-1.5 -1.5 ${CODE_SIZE + 3} ${CODE_SIZE + 3}`}
      shapeRendering="crispEdges"
    >
      <path d={codePath} />
    </svg>
  )
}
