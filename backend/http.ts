// Small helpers for reading requests and writing responses.
import { AppError } from './errors'

const MAX_JSON = 500_000 // a 60-post trip with long captions fits

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

/** Reads the request body as a JSON object. */
export async function readJson(req: Request): Promise<Record<string, unknown>> {
  const text = await req.text()
  if (text.length > MAX_JSON) throw new AppError(413, 'That’s too much data at once.')
  try {
    const v = JSON.parse(text)
    if (v && typeof v === 'object' && !Array.isArray(v)) return v
  } catch { /* falls through */ }
  throw new AppError(400, 'That request wasn’t understood.')
}
