// HTTP for workspaces: read the request, call the service, write the response.
import { requireUser } from '../auth'
import { json, readJson } from '../http'
import { validateName } from '../validators/postValidator'
import * as service from '../services/workspaceService'
import * as media from '../services/mediaService'

export async function mine(req: Request) {
  return json(await service.mine(await requireUser(req)))
}

export async function create(req: Request) {
  const user = await requireUser(req)
  return json(await service.create(user, validateName(await readJson(req))))
}

export async function get(req: Request, id: string) {
  return json(await service.owned(await requireUser(req), id))
}

/** Body = the file itself; Content-Type = its type. */
export async function upload(req: Request, id: string) {
  const w = await service.owned(await requireUser(req), id)
  return json({ url: await media.upload(w.id, req.headers.get('content-type') ?? '', await req.arrayBuffer()) })
}
