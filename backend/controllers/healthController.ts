// GET /api/health: the API is up and can reach the database. Also says when the worker last ran.
import { sql } from '../db'
import { json } from '../http'

export async function ping() {
  const [row] = await sql<{ at: Date | null }[]>`select (select at from worker_heartbeat where id = 1) as at`
  return json({ ok: true, workerLastRun: row.at?.toISOString() ?? null })
}
