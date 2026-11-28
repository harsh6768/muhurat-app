// HTTP for Trip mode.
import { requireUser } from '../auth'
import { json, readJson } from '../http'
import * as service from '../services/tripService'
import { validateTrip } from '../validators/tripValidator'

export async function list(req: Request, workspaceId: string) {
  return json(await service.list(await requireUser(req), workspaceId))
}

export async function create(req: Request, workspaceId: string) {
  const user = await requireUser(req)
  return json(await service.create(user, workspaceId, validateTrip(await readJson(req))))
}

export async function get(req: Request, id: string) {
  return json(await service.get(await requireUser(req), id))
}

/** POST /trips/:id/approve: approve every draft in the trip. */
export async function approveAll(req: Request, id: string) {
  return json(await service.approveAll(await requireUser(req), id))
}
