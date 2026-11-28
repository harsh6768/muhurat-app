// Who is calling: checks the Supabase sign-in token (Google login) sent as "Authorization: Bearer <token>".
import { createRemoteJWKSet, decodeProtectedHeader, jwtVerify } from 'jose'
import { AppError } from './errors'

export interface User { id: string; email: string; name: string }

const url = process.env.VITE_SUPABASE_URL
// Newer Supabase projects sign tokens with public keys (JWKS); older ones with a shared secret (HS256).
const jwks = url ? createRemoteJWKSet(new URL(`${url}/auth/v1/.well-known/jwks.json`)) : null
const secret = process.env.SUPABASE_JWT_SECRET ? new TextEncoder().encode(process.env.SUPABASE_JWT_SECRET) : null

/** The signed-in person, or null when the request has no token. A bad or expired token is a 401. */
export async function userFrom(req: Request): Promise<User | null> {
  const token = req.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
  if (!token) return null
  const hit = seen.get(token)
  if (hit && hit.until > Date.now()) return hit.user
  if (!url || !jwks) throw new AppError(503, 'Google sign-in isn’t set up. Add VITE_SUPABASE_URL to .env.local and restart npm run dev.')
  try {
    const opts = { issuer: `${url}/auth/v1`, audience: 'authenticated' }
    const hs = decodeProtectedHeader(token).alg === 'HS256'
    if (hs && !secret) throw new Error('HS256 token but SUPABASE_JWT_SECRET is not set')
    const { payload: p } = hs ? await jwtVerify(token, secret!, opts) : await jwtVerify(token, jwks, opts)
    const meta = (p.user_metadata ?? {}) as Record<string, string>
    const email = String(p.email ?? '')
    return { id: String(p.sub), email, name: meta.full_name || meta.name || email }
  } catch (e) {
    // Couldn't check it here (for example an HS256 token with no SUPABASE_JWT_SECRET): ask Supabase itself.
    const user = await askSupabase(token)
    if (user) return remember(token, user)
    console.warn('Sign-in token rejected:', (e as Error).message)
    throw new AppError(401, 'Please sign in again.')
  }
}

// Tokens Supabase already vouched for, so a warm server doesn't ask again on every click.
// Kept for 5 minutes at most, well inside a token's own 1-hour life.
const seen = new Map<string, { user: User; until: number }>()
function remember(token: string, user: User): User {
  if (seen.size > 500) seen.clear()
  seen.set(token, { user, until: Date.now() + 5 * 60_000 })
  return user
}

/** Supabase says who the token belongs to, whatever key it was signed with. Null when it says no. */
async function askSupabase(token: string): Promise<User | null> {
  const key = process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return null
  try {
    const res = await fetch(`${url}/auth/v1/user`, { headers: { authorization: `Bearer ${token}`, apikey: key } })
    if (!res.ok) return null
    const u = (await res.json()) as { id?: string; email?: string; user_metadata?: Record<string, string> }
    if (!u.id) return null
    const meta = u.user_metadata ?? {}
    const email = String(u.email ?? '')
    return { id: u.id, email, name: meta.full_name || meta.name || email }
  } catch {
    return null
  }
}

export async function requireUser(req: Request): Promise<User> {
  // Local only (DEV_USER_EMAIL in .env.local): act as one test user without Google. Never set it in production.
  const dev = process.env.DEV_USER_EMAIL
  if (dev && process.env.NODE_ENV !== 'production') return { id: `dev:${dev}`, email: dev, name: dev.split('@')[0] }
  const user = await userFrom(req)
  if (!user) throw new AppError(401, 'Please sign in with Google first.')
  return user
}
