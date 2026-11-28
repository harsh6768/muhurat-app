// Checks a trip sent by the app: a name, and 1 to TRIP_MAX_POSTS posts that each pass the normal post checks.
import { TRIP_MAX_POSTS } from '../../shared/tripPlan'
import type { TripInput } from '../../shared/types'
import { AppError } from '../errors'
import { validatePost } from './postValidator'

export function validateTrip(b: Record<string, unknown>): TripInput {
  const name = typeof b.name === 'string' ? b.name.trim() : ''
  if (!name || name.length > 80) throw new AppError(400, 'Give the trip a name (up to 80 characters).')
  if (!Array.isArray(b.posts) || !b.posts.length) throw new AppError(400, 'Add some photos or videos first.')
  if (b.posts.length > TRIP_MAX_POSTS) throw new AppError(400, `A trip can have up to ${TRIP_MAX_POSTS} posts. Split it into two trips.`)
  return {
    name,
    posts: b.posts.map((p, i) => {
      try { return validatePost(p && typeof p === 'object' ? p as Record<string, unknown> : {}) }
      catch (e) { throw e instanceof AppError ? new AppError(e.status, `Post ${i + 1}: ${e.message}`) : e }
    }),
  }
}
