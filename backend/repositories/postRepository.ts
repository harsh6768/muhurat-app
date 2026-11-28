// SQL for posts and their history. Only this layer talks to the database.
import type { Post, PostEvent, PostInput, PostStatus } from '../../shared/types'
import { sql } from '../db'

export type Row = {
  id: string; workspace_id: string; type: Post['type']; caption: string; media: string[]; post_at: Date; to_instagram: boolean; to_facebook: boolean
  status: PostStatus; attempts: number; instagram_id: string | null; facebook_id: string | null; error: string | null; trip_id: string | null; created_at: Date
}

export const toPost = (r: Row): Post => ({
  id: r.id, workspaceId: r.workspace_id, type: r.type, caption: r.caption, media: r.media, postAt: r.post_at.toISOString(),
  toInstagram: r.to_instagram, toFacebook: r.to_facebook, status: r.status, attempts: r.attempts,
  instagramId: r.instagram_id, facebookId: r.facebook_id, error: r.error, tripId: r.trip_id, createdAt: r.created_at.toISOString(),
})

export async function list(workspaceId: string, from: string, to: string): Promise<Post[]> {
  const rows = await sql<Row[]>`select * from posts where workspace_id = ${workspaceId} and post_at >= ${from} and post_at < ${to} order by post_at`
  return rows.map(toPost)
}

/** Every post that isn't a draft, for the calendar feed. */
export async function forFeed(workspaceId: string): Promise<Post[]> {
  const rows = await sql<Row[]>`select * from posts where workspace_id = ${workspaceId} and status <> 'draft' and post_at > now() - interval '60 days' order by post_at`
  return rows.map(toPost)
}

export async function get(id: string): Promise<Post | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null
  const [r] = await sql<Row[]>`select * from posts where id = ${id}`
  return r ? toPost(r) : null
}

export async function create(workspaceId: string, p: PostInput): Promise<Post> {
  const [r] = await sql<Row[]>`insert into posts (workspace_id, type, caption, media, post_at, to_instagram, to_facebook)
    values (${workspaceId}, ${p.type}, ${p.caption}, ${sql.json(p.media)}, ${p.postAt}, ${p.toInstagram}, ${p.toFacebook}) returning *`
  return toPost(r)
}

/** Saves an edit. An edited post goes back to draft, so it is approved again as it now is. */
export async function update(id: string, p: PostInput): Promise<Post> {
  const [r] = await sql<Row[]>`update posts set type = ${p.type}, caption = ${p.caption}, media = ${sql.json(p.media)}, post_at = ${p.postAt},
    to_instagram = ${p.toInstagram}, to_facebook = ${p.toFacebook}, status = 'draft', attempts = 0, next_try_at = null, error = null
    where id = ${id} returning *`
  return toPost(r)
}

/** Moves a post from one of `from` to `to`. Null when it was no longer in one of `from` (someone else changed it first). */
export async function setStatus(id: string, from: PostStatus[], to: PostStatus): Promise<Post | null> {
  const [r] = await sql<Row[]>`update posts set status = ${to}, attempts = case when ${to}::text = 'approved' then 0 else attempts end,
    next_try_at = null, error = case when ${to}::text = 'approved' then null else error end
    where id = ${id} and status in ${sql(from)} returning *`
  return r ? toPost(r) : null
}

export async function remove(id: string) {
  await sql`delete from posts where id = ${id}`
}

export async function events(postId: string): Promise<PostEvent[]> {
  return sql<PostEvent[]>`select at, what, by_name as by from post_events where post_id = ${postId} order by at, id`
}

export async function addEvent(postId: string, what: string, by: string | null = null) {
  await sql`insert into post_events (post_id, what, by_name) values (${postId}, ${what}, ${by})`
}

// ---- for the worker ----

/** Takes up to `limit` due posts and marks them "posting", so two workers never post the same one. */
export async function claimDue(limit = 5): Promise<Post[]> {
  const rows = await sql<Row[]>`update posts set status = 'posting', posting_since = now() where id in (
      select id from posts where status = 'approved' and post_at <= now() and (next_try_at is null or next_try_at <= now())
      order by post_at limit ${limit} for update skip locked)
    returning *`
  return rows.map(toPost)
}

export async function markPosted(id: string, instagramId: string | null, facebookId: string | null, error: string | null) {
  await sql`update posts set status = 'posted', instagram_id = ${instagramId}, facebook_id = ${facebookId}, error = ${error}, posting_since = null where id = ${id}`
}

/** A failed try: back to approved with a later try time, or failed for good. */
export async function markTryFailed(id: string, error: string, giveUp: boolean, retryInMinutes: number) {
  await sql`update posts set attempts = attempts + 1, error = ${error}, posting_since = null,
    status = ${giveUp ? 'failed' : 'approved'}, next_try_at = ${giveUp ? null : sql`now() + make_interval(mins => ${retryInMinutes})`}
    where id = ${id}`
}

/** Posts stuck in "posting" (the worker stopped mid-post). Marked failed, not retried: Instagram may already have it. */
export async function failStuck(minutes = 15): Promise<string[]> {
  const rows = await sql<{ id: string }[]>`update posts set status = 'failed', posting_since = null,
    error = 'Posting stopped halfway. Check Instagram before you try again, it may already be there.'
    where status = 'posting' and posting_since < now() - make_interval(mins => ${minutes}) returning id`
  return rows.map((r) => r.id)
}

export async function heartbeat() {
  await sql`insert into worker_heartbeat (id, at) values (1, now()) on conflict (id) do update set at = now()`
}
