// Trip mode against a real Postgres (skipped without DATABASE_URL).
import { describe, expect, it } from 'vitest'
import { sql } from '../db'
import * as workspaces from '../repositories/workspaceRepository'
import * as trips from '../services/tripService'

const user = { id: `u${Math.random()}`, email: 'h@x.in', name: 'Harsh' }
const post = (hours: number) => ({ type: 'image' as const, caption: 'Goa, day 1', media: ['https://x/a.jpg'], postAt: new Date(Date.now() + hours * 36e5).toISOString(), toInstagram: true, toFacebook: true })

describe.skipIf(!process.env.DATABASE_URL)('trips', () => {
  it('saves all posts as drafts, then approves the future ones in one go', async () => {
    const ws = await workspaces.create('Test', user.id, 'Harsh', `t${Math.random()}`)
    const { trip, posts } = await trips.create(user, ws.id, { name: 'Goa', posts: [post(24), post(48), post(72)] })
    expect([trip.posts, trip.drafts, posts.every((p) => p.status === 'draft' && p.tripId === trip.id)]).toEqual([3, 3, true])
    await sql`update posts set post_at = now() - interval '1 hour' where id = ${posts[0].id}`
    expect(await trips.approveAll(user, trip.id)).toEqual({ approved: 2, skipped: 1 })
    const after = await trips.get(user, trip.id)
    expect(after.posts.map((p) => p.status)).toEqual(['draft', 'approved', 'approved'])
    expect((await trips.list(user, ws.id))[0]).toMatchObject({ name: 'Goa', posts: 3, drafts: 1 })
  })

  it("keeps other people's trips hidden", async () => {
    const ws = await workspaces.create('Test', user.id, 'Harsh', `t${Math.random()}`)
    const { trip } = await trips.create(user, ws.id, { name: 'Goa', posts: [post(24)] })
    await expect(trips.get({ ...user, id: 'someone-else' }, trip.id)).rejects.toThrow(/wasn’t found/)
  })
})
