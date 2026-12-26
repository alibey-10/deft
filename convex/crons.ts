import { cronJobs } from 'convex/server'
import { internal } from './_generated/api'

const crons = cronJobs()

// A fixed interval rather than `*/3` day-of-month, which restarts on the 1st and gives uneven gaps.
crons.interval('scan author repos for skills', { hours: 72 }, internal.skillScan.start, {
  trigger: 'cron',
})

// Every 2 days: crawl skills.sh trending and add new UI skills (see `convex/skillDiscovery.ts`).
crons.interval('discover UI skills on skills.sh', { hours: 48 }, internal.skillDiscovery.start, {
  trigger: 'cron',
})

// Every 5 days: load every listed DESIGN.md again. An interval also runs once when it's first deployed.
crons.interval('refresh DESIGN.md files', { hours: 120 }, internal.designMdSync.sync, {})

export default crons
