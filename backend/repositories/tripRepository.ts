// SQL for trips (Trip mode). Only this layer talks to the database.
import type { Post, PostInput, Trip } from '../../shared/types'
import { sql } from '../db'
import { toPost, type Row as PostRow } from './postRepository'

type Row = { id: string; workspace_id: string; name: string; created_at: Date; posts: number; posted: number; drafts: number }

const toTrip = (r: Row): Trip => ({
  id: r.id, workspaceId: r.workspace_id, name: r.name, createdAt: r.created_at.toISOString(),
  posts: Number(r.posts), posted: Number(r.posted), drafts: Number(r.drafts),
})

const withCounts = sql`select t.*, count(p.id)::int as posts,
  count(p.id) filter (where p.status = 'posted')::int as posted,
  count(p.id) filter (where p.status in ('draft', 'waiting'))::int as drafts
  from trips t left join posts p on p.trip_id = t.id`

/** Makes the trip and all its posts (as drafts) together: either all are saved or none. */
export async function create(workspaceId: string, name: string, posts: PostInput[], by: string): Promise<string> {
  return sql.begin(async (tx) => {
    const [{ id }] = await tx<{ id: string }[]>`insert into trips (workspace_id, name) values (${workspaceId}, ${name}) returning id`
    for (const p of posts) {
      const [post] = await tx<{ id: string }[]>`insert into posts (workspace_id, trip_id, type, caption, media, post_at, to_instagram, to_facebook)
        values (${workspaceId}, ${id}, ${p.type}, ${p.caption}, ${tx.json(p.media)}, ${p.postAt}, ${p.toInstagram}, ${p.toFacebook}) returning id`
      await tx`insert into post_events (post_id, what, by_name) values (${post.id}, ${`Planned in trip "${name}"`}, ${by})`
    }
    return id
  })
}

export async function list(workspaceId: string): Promise<Trip[]> {
  const rows = await sql<Row[]>`${withCounts} where t.workspace_id = ${workspaceId} group by t.id order by t.created_at desc`
  return rows.map(toTrip)
}

export async function get(id: string): Promise<Trip | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null
  const [r] = await sql<Row[]>`${withCounts} where t.id = ${id} group by t.id`
  return r ? toTrip(r) : null
}

export async function posts(tripId: string): Promise<Post[]> {
  const rows = await sql<PostRow[]>`select * from posts where trip_id = ${tripId} order by post_at`
  return rows.map(toPost)
}
