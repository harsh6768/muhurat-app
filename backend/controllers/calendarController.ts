// The private calendar feed: no sign-in, the secret in the link is the key.
import { AppError } from '../errors'
import * as posts from '../repositories/postRepository'
import * as workspaces from '../repositories/workspaceRepository'
import { ics } from '../services/calendarService'

export async function feed(req: Request, file: string) {
  const w = await workspaces.getByFeedToken(file.replace(/\.ics$/, ''))
  if (!w) throw new AppError(404, 'This calendar link is no longer valid.')
  const origin = new URL(req.url).origin
  return new Response(ics(w.name, await posts.forFeed(w.id), origin), {
    headers: { 'content-type': 'text/calendar; charset=utf-8', 'cache-control': 'no-store' },
  })
}
