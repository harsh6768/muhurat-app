// HTTP for posts.
import { requireUser } from '../auth'
import { json, readJson } from '../http'
import * as service from '../services/postService'
import { validatePost } from '../validators/postValidator'

export async function month(req: Request, workspaceId: string) {
  const ym = new URL(req.url).searchParams.get('month') ?? ''
  return json(await service.month(await requireUser(req), workspaceId, ym))
}

export async function create(req: Request, workspaceId: string) {
  const user = await requireUser(req)
  return json(await service.create(user, workspaceId, validatePost(await readJson(req))))
}

export async function get(req: Request, id: string) {
  return json(await service.get(await requireUser(req), id))
}

export async function update(req: Request, id: string) {
  const user = await requireUser(req)
  return json(await service.update(user, id, validatePost(await readJson(req))))
}

/** POST /posts/:id/send | approve | unapprove | retry */
export async function move(req: Request, id: string, action: string) {
  return json(await service.move(await requireUser(req), id, action))
}

export async function remove(req: Request, id: string) {
  await service.remove(await requireUser(req), id)
  return json({ ok: true })
}
