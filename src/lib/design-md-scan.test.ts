import { describe, expect, it } from 'vite-plus/test'

import {
  allRules,
  initialScan,
  isInFile,
  reduceScan,
  type ScanAction,
  type ScanState,
} from './design-md-scan.ts'

const run = (state: ScanState, ...actions: ScanAction[]) => actions.reduce(reduceScan, state)
const arrived = { type: 'arrived' } as const
const next = { type: 'next' } as const
const whole = run(
  initialScan,
  { type: 'add' },
  ...allRules.slice(1).flatMap(() => [arrived, next]),
  arrived,
)

describe('DESIGN.md scan', () => {
  it('takes the file in one rule per pass', () => {
    const first = run(initialScan, { type: 'add' })
    expect(first).toMatchObject({ moving: true, from: [], to: ['layout'], rule: 'layout' })
    expect(whole).toMatchObject({ scan: 4, moving: false, to: allRules, queue: [] })
  })

  it('skips a rule crossed out before its turn, and still plays the rest', () => {
    const state = run(initialScan, { type: 'add' }, { type: 'toggle', rule: 'voice' })
    expect(state).toMatchObject({ scan: 1, to: ['layout'], queue: ['type', 'color'] })
    expect(isInFile(state, 'voice')).toBe(false)
    expect(isInFile(state, 'color')).toBe(true)
  })

  it('leaves the pass it interrupts alone', () => {
    const passing = run(whole, { type: 'toggle', rule: 'color' })
    const state = run(passing, { type: 'toggle', rule: 'type' })
    expect(state).toMatchObject({ scan: passing.scan, to: passing.to, queue: ['type'] })
    expect(run(state, arrived, next).to).toEqual(['layout', 'voice'])
  })

  it('takes the file away once the line has arrived', () => {
    const state = run(initialScan, { type: 'add' }, { type: 'remove' })
    expect(state).toMatchObject({ scan: 1, to: ['layout'], removing: true })
    expect(allRules.some((rule) => isInFile(state, rule))).toBe(false)
    expect(run(state, arrived)).toMatchObject({ scan: 2, from: ['layout'], to: [] })
    expect(run(state, { type: 'add' }, arrived).queue).toEqual(['type', 'color', 'voice'])
  })

  it('changes at once with reduced motion', () => {
    const state = run(initialScan, { type: 'add', still: true })
    expect(state).toMatchObject({ moving: false, to: allRules, queue: [] })
    expect(run(state, { type: 'toggle', rule: 'type', still: true })).toMatchObject({
      moving: false,
      to: ['layout', 'color', 'voice'],
    })
  })
})
