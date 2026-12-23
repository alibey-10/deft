import { useEffect, useState } from 'react'

/** The rules, in the order they are applied. A card carries every rule up to its own. */
export const RULES = ['clean', 'type', 'layout', 'access', 'motion'] as const

const TIMES = ['6:00', '6:30', '7:00', '7:30', '8:00', '8:30']
const COLUMNS = 3

/** A designer's red markup: an outline, or a gap filled in, with a badge naming it. */
function Mark({ rule, children }: { rule: (typeof RULES)[number]; children: string }) {
  return (
    <span aria-hidden data-part="mark" data-for={rule}>
      <b>{children}</b>
    </span>
  )
}

/**
 * One booking form, drawn with the first `applied` rules in force (0 is what agents tend
 * to draw). The markup never changes; styles/home.css restyles it per rule, so what you see is only
 * design. The last one works: pick a time, change the guests, press the button.
 */
export function BookingCard({
  applied,
  live = false,
  marks = true,
}: {
  applied: number
  live?: boolean
  /** Whether the red markup shows what the newest rule changed. */
  marks?: boolean
}) {
  const [guests, setGuests] = useState(2)
  const [slot, setSlot] = useState(3)
  const [reserved, setReserved] = useState(false)
  const [touched, setTouched] = useState(false)

  // Until someone uses it, the form shows its own motion by moving between two times.
  useEffect(() => {
    if (!live || touched) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => setSlot((current) => (current === 3 ? 4 : 3)), 1600)
    return () => clearInterval(timer)
  }, [live, touched])

  useEffect(() => {
    if (!reserved) return
    const timer = setTimeout(() => setReserved(false), 2400)
    return () => clearTimeout(timer)
  }, [reserved])

  const pick = (index: number) => {
    setTouched(true)
    setReserved(false)
    setSlot(index)
  }
  const seat = (step: number) => {
    setTouched(true)
    setReserved(false)
    setGuests((current) => Math.min(8, Math.max(1, current + step)))
  }

  return (
    <div
      data-slot="booking"
      data-rules={RULES.slice(0, applied).join(' ')}
      data-latest={marks ? RULES[applied - 1] : undefined}
      data-touched={touched || undefined}
    >
      <span data-part="badge">✨ AI-Powered Booking</span>
      <div data-part="body">
        <div data-part="head">
          <p data-part="title">
            <span data-part="emoji">🍝 </span>
            Osteria Lume
            <Mark rule="type">one clear level up</Mark>
          </p>
          <p data-part="meta">
            <span>
              Friday, 23 January
              <Mark rule="access">7.6:1 contrast</Mark>
            </span>
          </p>
          <Mark rule="layout">3×</Mark>
        </div>

        <div data-part="guests">
          <span data-part="label">Guests</span>
          <div data-part="stepper">
            <button type="button" aria-label="One guest fewer" onClick={() => seat(-1)}>
              −
            </button>
            <output aria-live="polite">{guests}</output>
            <button type="button" aria-label="One guest more" onClick={() => seat(1)}>
              +
            </button>
          </div>
        </div>

        <div data-part="times" role="group" aria-label="Time">
          <span data-part="label">
            Time
            <Mark rule="layout">1×</Mark>
          </span>
          <div data-part="slots">
            <span
              aria-hidden
              data-part="highlight"
              style={{
                transform: `translate(calc(${slot % COLUMNS} * (100% + var(--slot-gap))), calc(${Math.floor(slot / COLUMNS)} * (100% + var(--slot-gap))))`,
              }}
            />
            {TIMES.map((time, index) => (
              <button
                key={time}
                type="button"
                aria-pressed={index === slot}
                onClick={() => pick(index)}
              >
                {time}
              </button>
            ))}
            <Mark rule="access">at least 44 px</Mark>
          </div>
        </div>

        <div data-part="foot">
          <button
            type="button"
            data-part="submit"
            onClick={() => {
              setTouched(true)
              setReserved(true)
            }}
          >
            {reserved ? `Table held for ${TIMES[slot]}` : `Reserve for ${TIMES[slot]}`}
            <span data-part="emoji"> 🚀</span>
            <Mark rule="clean">one accent</Mark>
            <Mark rule="motion">press me</Mark>
          </button>
          <p data-part="note">Free to cancel until noon on Friday</p>
        </div>
      </div>
    </div>
  )
}
