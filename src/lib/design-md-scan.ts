/** The parts of the example DESIGN.md that the screens can follow or ignore. */
export type Rule = 'layout' | 'type' | 'color' | 'voice'

/** Every rule, in the order the scene takes them in. */
export const allRules: readonly Rule[] = ['layout', 'type', 'color', 'voice']

/**
 * The scene at the top of /design-md. The red line changes one thing per pass, so whatever is
 * clicked while it's moving waits for it to arrive.
 */
export type ScanState = {
  /** Counts passes, so each one restarts the animation. 0 is the page as served. */
  scan: number
  /** Whether the line is on its way down. */
  moving: boolean
  /** The rules the screen follows below the line, and above it. */
  from: readonly Rule[]
  to: readonly Rule[]
  /** The rule this pass is about, for the line's badge. */
  rule?: Rule
  /** Rules still to be switched on or off, one pass each. */
  queue: readonly Rule[]
  /** The file was taken away while the line was moving. */
  removing: boolean
}

/** `still` is for reduced motion: the change is simply there, without a pass. */
export type ScanAction =
  | { type: 'add'; still?: boolean }
  | { type: 'remove'; still?: boolean }
  | { type: 'toggle'; rule: Rule; still?: boolean }
  /** The line has reached the bottom. */
  | { type: 'arrived' }
  | { type: 'next' }

export const initialScan: ScanState = {
  scan: 0,
  moving: false,
  from: [],
  to: [],
  queue: [],
  removing: false,
}

const flip = (rules: readonly Rule[], rule: Rule) =>
  rules.includes(rule) ? rules.filter((r) => r !== rule) : [...rules, rule]

function pass(state: ScanState, change: Partial<ScanState> & Pick<ScanState, 'to'>): ScanState {
  return {
    scan: state.scan + 1,
    moving: true,
    from: state.to,
    queue: [],
    removing: false,
    ...change,
  }
}

export function reduceScan(state: ScanState, action: ScanAction): ScanState {
  const still = 'still' in action && action.still
  switch (action.type) {
    case 'add': {
      if (still) return pass(state, { to: allRules, moving: false })
      const queue = allRules.filter((rule) => !state.to.includes(rule))
      const waiting = { ...state, queue, removing: false }
      return state.moving ? waiting : reduceScan(waiting, { type: 'next' })
    }
    case 'remove':
      if (state.moving && !still) return { ...state, queue: [], removing: true }
      return pass(state, { to: [], moving: !still })
    case 'toggle': {
      const { rule } = action
      if (still)
        return pass(state, { to: [...state.queue, rule].reduce(flip, state.to), moving: false })
      if (state.queue.includes(rule)) return { ...state, queue: flip(state.queue, rule) }
      const waiting = { ...state, queue: [rule, ...state.queue] }
      return state.moving ? waiting : reduceScan(waiting, { type: 'next' })
    }
    case 'arrived':
      return state.removing ? pass(state, { to: [] }) : { ...state, moving: false }
    case 'next': {
      const [rule, ...queue] = state.queue
      return rule ? pass(state, { to: flip(state.to, rule), rule, queue }) : state
    }
  }
}

/** Whether a rule stands in the file, counting what's still to come. */
export const isInFile = ({ to, queue, removing }: ScanState, rule: Rule) =>
  !removing && to.includes(rule) !== queue.includes(rule)
