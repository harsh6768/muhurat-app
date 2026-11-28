// Rules for posts: who can see them, and which status changes are allowed.
import type { Post, PostEvent, PostInput, PostStatus } from '../../shared/types'
import type { User } from '../auth'
import { AppError } from '../errors'
import * as repo from '../repositories/postRepository'
import { owned } from './workspaceService'

/** Posts in one month ("2026-12"), with a week either side so the calendar grid's edges are filled. */
export async function month(user: User, workspaceId: string, ym: string): Promise<Post[]> {
  await owned(user, workspaceId)
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(ym)) throw new AppError(400, 'Pick a month like 2026-12.')
  const start = Date.parse(`${ym}-01T00:00:00+05:30`)
  return repo.list(workspaceId, new Date(start - 7 * 864e5).toISOString(), new Date(start + 38 * 864e5).toISOString())
}

/** The post, if it belongs to one of this person's workspaces. */
async function mineOr404(user: User, id: string): Promise<Post> {
  const post = await repo.get(id)
  if (post) { await owned(user, post.workspaceId); return post }
  throw new AppError(404, 'That post wasn’t found.')
}

export async function get(user: User, id: string): Promise<{ post: Post; events: PostEvent[] }> {
  const post = await mineOr404(user, id)
  return { post, events: await repo.events(id) }
}

export async function create(user: User, workspaceId: string, input: PostInput): Promise<Post> {
  await owned(user, workspaceId)
  const post = await repo.create(workspaceId, input)
  await repo.addEvent(post.id, 'Created', user.name)
  return post
}

export async function update(user: User, id: string, input: PostInput): Promise<Post> {
  const post = await mineOr404(user, id)
  if (['posting', 'posted'].includes(post.status)) throw new AppError(409, 'This post is already live, so it can’t be changed here.')
  const saved = await repo.update(id, input)
  await repo.addEvent(id, post.status === 'draft' ? 'Edited' : 'Edited, so it needs a new OK', user.name)
  return saved
}

/** Allowed moves: what each action needs the post to be in, where it goes, and the History line. */
const MOVES: Record<string, { from: PostStatus[]; to: PostStatus; say: string }> = {
  send: { from: ['draft'], to: 'waiting', say: 'Sent for OK' },
  approve: { from: ['draft', 'waiting'], to: 'approved', say: 'Approved' },
  unapprove: { from: ['waiting', 'approved'], to: 'draft', say: 'Moved back to draft' },
  retry: { from: ['failed'], to: 'approved', say: 'Trying again' },
}

export async function move(user: User, id: string, action: string): Promise<Post> {
  const m = MOVES[action]
  if (!m) throw new AppError(400, 'That action isn’t known.')
  const post = await mineOr404(user, id)
  if (action === 'approve' && Date.parse(post.postAt) < Date.now() - 60_000)
    throw new AppError(409, 'This post’s time has passed. Pick a new time first.')
  const moved = await repo.setStatus(id, m.from, m.to)
  if (!moved) throw new AppError(409, `This post is ${post.status} now, so it can’t be changed that way. Reload to see it.`)
  await repo.addEvent(id, m.say, user.name)
  return moved
}

export async function remove(user: User, id: string) {
  const post = await mineOr404(user, id)
  if (post.status === 'posting') throw new AppError(409, 'This post is being posted right now. Try again in a minute.')
  await repo.remove(id)
}
