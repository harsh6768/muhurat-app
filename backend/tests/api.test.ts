// Runs against a real Postgres when DATABASE_URL is set (load backend/schema.sql first); skipped otherwise.
import { describe, expect, it } from 'vitest'
import api from '../api'

const as = (email: string) => { process.env.DEV_USER_EMAIL = email }
const call = async (method: string, path: string, body?: unknown) => {
  const r = await api(new Request(`http://x/api${path}`, { method, body: body === undefined ? undefined : JSON.stringify(body) }))
  return { status: r.status, body: r.headers.get('content-type')?.includes('json') ? await r.json() : await r.text() }
}
const reel = (postAt: string) => ({ type: 'reel', caption: 'POV: cousin handling rooms', media: ['https://x.supabase.co/r.mp4'], postAt })

describe.skipIf(!process.env.DATABASE_URL)('api', () => {
  it('keeps each business private and moves posts through draft, OK and approval', async () => {
    as(`owner${Date.now()}@test.in`)
    const ws = (await call('POST', '/workspaces', { name: 'Padharoji' })).body
    expect(ws.feedToken).toHaveLength(32)
    const later = new Date(Date.now() + 864e5).toISOString()
    const post = (await call('POST', `/workspaces/${ws.id}/posts`, reel(later))).body
    expect(post.status).toBe('draft')

    // Someone else sees nothing.
    as(`other${Date.now()}@test.in`)
    expect((await call('GET', `/posts/${post.id}`)).status).toBe(404)
    expect((await call('GET', `/workspaces/${ws.id}/posts?month=2026-12`)).status).toBe(404)
    expect((await call('POST', `/posts/${post.id}/approve`)).status).toBe(404)

    as(`third${Date.now()}@test.in`)
    expect((await call('GET', '/workspaces')).body).toEqual([])
  })

  it('allows only the right status moves, and an edit needs a new OK', async () => {
    as(`flow${Date.now()}@test.in`)
    const ws = (await call('POST', '/workspaces', { name: 'Studio' })).body
    const later = new Date(Date.now() + 864e5).toISOString()
    const { id } = (await call('POST', `/workspaces/${ws.id}/posts`, reel(later))).body
    expect((await call('POST', `/posts/${id}/retry`)).status).toBe(409) // only failed posts retry
    expect((await call('POST', `/posts/${id}/send`)).body.status).toBe('waiting')
    expect((await call('POST', `/posts/${id}/approve`)).body.status).toBe('approved')
    expect((await call('PUT', `/posts/${id}`, { ...reel(later), caption: 'New words' })).body.status).toBe('draft')
    const { events } = (await call('GET', `/posts/${id}`)).body
    expect(events.map((e: { what: string }) => e.what)).toEqual(['Created', 'Sent for OK', 'Approved', 'Edited, so it needs a new OK'])

    const past = (await call('POST', `/workspaces/${ws.id}/posts`, reel('2020-01-01T00:00:00.000Z'))).body
    expect((await call('POST', `/posts/${past.id}/approve`)).status).toBe(409)

    // The month view and the calendar feed (drafts stay out of the feed).
    const month = later.slice(0, 7)
    expect((await call('GET', `/workspaces/${ws.id}/posts?month=${month}`)).body.length).toBeGreaterThanOrEqual(1)
    await call('POST', `/posts/${id}/approve`)
    const feed = await call('GET', `/calendar/${ws.feedToken}.ics`)
    expect(feed.body).toContain(`UID:${id}@muhurat`)
    expect(feed.body).not.toContain(`UID:${past.id}@muhurat`)
    expect((await call('GET', '/calendar/nope.ics')).status).toBe(404)
  })

  it('rejects bad input with a clear message', async () => {
    as(`bad${Date.now()}@test.in`)
    expect((await call('POST', '/workspaces', { name: ' ' })).body.error).toContain('business name')
    expect((await call('GET', '/posts/not-a-uuid')).status).toBe(404)
  })
})
