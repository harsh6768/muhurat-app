// The worker's rules, against a real Postgres (skipped without DATABASE_URL). Meta is faked.
import { describe, expect, it, vi } from 'vitest'
import { sql } from '../db'
import { encrypt } from '../crypto'
import * as posts from '../repositories/postRepository'
import * as workspaces from '../repositories/workspaceRepository'
import { runOnce, type Publishers } from '../services/schedulerService'

process.env.TOKEN_KEY ||= 'a'.repeat(64)

async function duePost(toFacebook = true) {
  const ws = await workspaces.create('Test', `w${Math.random()}`, 'Harsh', `t${Math.random()}`)
  await workspaces.saveChannel(ws.id, 'instagram', 'ig1', '@test', encrypt('ig-token'))
  await workspaces.saveChannel(ws.id, 'facebook', 'pg1', 'Test Page', encrypt('page-token'))
  const p = await posts.create(ws.id, { type: 'reel', caption: 'hi', media: ['https://x/r.mp4'], postAt: new Date(Date.now() + 60_000).toISOString(), toInstagram: true, toFacebook })
  await posts.setStatus(p.id, ['draft'], 'approved')
  await sql`update posts set post_at = now() - interval '1 minute' where id = ${p.id}`
  return p.id
}
// Other tests' due posts may be claimed in the same round; only look at ours.
const run = async (id: string, send: Publishers) => (await runOnce(send))[id]
const due = (id: string) => sql`update posts set next_try_at = now() - interval '1 second' where id = ${id}`

describe.skipIf(!process.env.DATABASE_URL)('scheduler', () => {
  it('posts to Instagram then Facebook, once, with the decrypted tokens', async () => {
    const id = await duePost()
    const send = { instagram: vi.fn().mockResolvedValue('IG1'), facebook: vi.fn().mockResolvedValue('FB1') }
    expect(await run(id, send)).toBe('posted')
    expect(send.instagram.mock.calls[0].slice(1)).toEqual(['ig1', 'ig-token'])
    expect(send.facebook.mock.calls[0].slice(1)).toEqual(['pg1', 'page-token'])
    expect(await run(id, send)).toBeUndefined() // never twice
    const p = await posts.get(id)
    expect([p?.status, p?.instagramId, p?.facebookId]).toEqual(['posted', 'IG1', 'FB1'])
  })

  it('retries Instagram failures twice, then gives up', async () => {
    const id = await duePost()
    const send = { instagram: vi.fn().mockRejectedValue(new Error('Media not ready')), facebook: vi.fn() }
    expect(await run(id, send)).toBe('retry')
    expect(await run(id, send)).toBeUndefined() // waits 2 minutes before the next try
    await due(id)
    expect(await run(id, send)).toBe('retry')
    await due(id)
    expect(await run(id, send)).toBe('failed')
    expect(send.facebook).not.toHaveBeenCalled()
    const p = await posts.get(id)
    expect([p?.status, p?.attempts, p?.error]).toEqual(['failed', 3, 'Media not ready'])
    expect((await posts.events(id)).at(-1)?.what).toBe('Failed after 3 tries: Media not ready')
  })

  it('a Facebook failure after Instagram is only a note, never a re-post', async () => {
    const id = await duePost()
    const send = { instagram: vi.fn().mockResolvedValue('IG2'), facebook: vi.fn().mockRejectedValue(new Error('Page token expired')) }
    expect(await run(id, send)).toBe('posted')
    const p = await posts.get(id)
    expect([p?.status, p?.error]).toEqual(['posted', 'Facebook failed: Page token expired'])
  })

  it('marks a post stuck in "posting" as failed instead of posting it again', async () => {
    const id = await duePost()
    await sql`update posts set status = 'posting', posting_since = now() - interval '20 minutes' where id = ${id}`
    await runOnce({ instagram: vi.fn(), facebook: vi.fn() })
    expect((await posts.get(id))?.status).toBe('failed')
  })
})
