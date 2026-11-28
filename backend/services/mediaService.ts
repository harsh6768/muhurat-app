// Saves an uploaded photo or video to Supabase Storage and returns its public URL (Meta fetches media by URL).
// shortcut: a public bucket with unguessable file names; move to signed links if customers ask for private media.
import { randomUUID } from 'node:crypto'
import { AppError } from '../errors'

const TYPES: Record<string, { ext: string; max: number }> = {
  'image/jpeg': { ext: 'jpg', max: 8e6 }, // Instagram's photo limit is 8 MB
  'image/png': { ext: 'png', max: 8e6 },
  'video/mp4': { ext: 'mp4', max: 100e6 }, // shortcut: whole file in memory; stream to storage if we allow bigger videos
  'video/quicktime': { ext: 'mov', max: 100e6 },
}
const BUCKET = 'muhurat'

export async function upload(workspaceId: string, type: string, body: ArrayBuffer): Promise<string> {
  const t = TYPES[type]
  if (!t) throw new AppError(415, 'Use a JPG or PNG photo, or an MP4 or MOV video.')
  if (!body.byteLength) throw new AppError(400, 'That file is empty.')
  if (body.byteLength > t.max) throw new AppError(413, `That file is too big. The limit is ${t.max / 1e6} MB.`)
  const { VITE_SUPABASE_URL: url, SUPABASE_SERVICE_KEY: key } = process.env
  if (!url || !key) throw new AppError(503, 'File uploads aren’t set up. Add SUPABASE_SERVICE_KEY to .env.local.')
  const path = `${workspaceId}/${randomUUID()}.${t.ext}`
  // Storage wants the legacy service_role key (a JWT, eyJ...) in both headers.
  const res = await fetch(`${url}/storage/v1/object/${BUCKET}/${path}`, {
    method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': type }, body,
  })
  if (!res.ok) { console.error('upload failed', res.status, await res.text()); throw new AppError(502, 'The upload didn’t go through. Please try again.') }
  return `${url}/storage/v1/object/public/${BUCKET}/${path}`
}
