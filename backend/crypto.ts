// Encrypts Instagram/Facebook tokens before they go into the database (AES-256-GCM, key from TOKEN_KEY).
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { AppError } from './errors'

function key(): Buffer {
  const hex = process.env.TOKEN_KEY ?? ''
  if (!/^[0-9a-f]{64}$/i.test(hex)) throw new AppError(503, 'TOKEN_KEY is missing. Set 64 hex characters (openssl rand -hex 32).')
  return Buffer.from(hex, 'hex')
}

/** "iv.tag.data", all base64. */
export function encrypt(text: string): string {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', key(), iv)
  const data = Buffer.concat([c.update(text, 'utf8'), c.final()])
  return [iv, c.getAuthTag(), data].map((b) => b.toString('base64')).join('.')
}

export function decrypt(box: string): string {
  const [iv, tag, data] = box.split('.').map((s) => Buffer.from(s, 'base64'))
  const d = createDecipheriv('aes-256-gcm', key(), iv)
  d.setAuthTag(tag)
  return Buffer.concat([d.update(data), d.final()]).toString('utf8')
}
