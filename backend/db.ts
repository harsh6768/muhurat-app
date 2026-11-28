// The database connection, from DATABASE_URL (.env.local locally, the server's env file in production).
import postgres from 'postgres'

export const hasDatabase = !!process.env.DATABASE_URL

const url = process.env.DATABASE_URL || 'postgres://not-configured'
// Supabase's transaction pooler (port 6543) can't keep prepared statements; use the session pooler (5432) where you can.
export const sql = postgres(url, { prepare: !/:6543\//.test(url), fetch_types: false, max: 3, idle_timeout: 20 })
