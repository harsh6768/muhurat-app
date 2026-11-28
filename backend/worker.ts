// The scheduler: checks for due posts every minute. Runs as its own service next to the API (deploy/muhurat-worker.service).
import { runOnce } from './services/schedulerService'

async function tick() {
  try {
    const results = await runOnce()
    const n = Object.keys(results).length
    if (n) console.log(`worker: ${n} due`, results)
  } catch (e) {
    console.error('worker round failed:', (e as Error).message) // database down: the next round tries again
  }
}

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set')
await tick()
// The next round starts a minute after this one ended, so rounds never overlap.
const loop = () => setTimeout(() => tick().then(loop), 60_000)
loop()
