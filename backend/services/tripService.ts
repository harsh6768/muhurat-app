// Rules for Trip mode: who can see a trip, making it, and approving all its posts at once. See docs/trip-mode.md.
import type { Post, Trip, TripInput } from '../../shared/types'
import type { User } from '../auth'
import { AppError } from '../errors'
import * as tripRepo from '../repositories/tripRepository'
import { move } from './postService'
import { owned } from './workspaceService'

export async function list(user: User, workspaceId: string): Promise<Trip[]> {
  await owned(user, workspaceId)
  return tripRepo.list(workspaceId)
}

async function mineOr404(user: User, id: string): Promise<Trip> {
  const trip = await tripRepo.get(id)
  if (trip) { await owned(user, trip.workspaceId); return trip }
  throw new AppError(404, 'That trip wasn’t found.')
}

export async function get(user: User, id: string): Promise<{ trip: Trip; posts: Post[] }> {
  const trip = await mineOr404(user, id)
  return { trip, posts: await tripRepo.posts(id) }
}

/** Saves the trip with all its posts as drafts. Nothing posts until the person approves. */
export async function create(user: User, workspaceId: string, input: TripInput): Promise<{ trip: Trip; posts: Post[] }> {
  await owned(user, workspaceId)
  const id = await tripRepo.create(workspaceId, input.name, input.posts, user.name)
  return get(user, id)
}

/**
 * Approves every draft or waiting post in the trip, one by one through the normal post rules,
 * so each gets its own History line. Posts whose time has passed are left as drafts and counted.
 */
export async function approveAll(user: User, id: string): Promise<{ approved: number; skipped: number }> {
  await mineOr404(user, id)
  let approved = 0, skipped = 0
  for (const p of await tripRepo.posts(id)) {
    if (!['draft', 'waiting'].includes(p.status)) continue
    try { await move(user, p.id, 'approve'); approved++ } catch (e) { if (e instanceof AppError) skipped++; else throw e }
  }
  return { approved, skipped }
}
