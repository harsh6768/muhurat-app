// HTTP for workspaces: read the request, call the service, write the response.
import { requireUser } from '../auth'
import { AppError } from '../errors'
import { json, readJson } from '../http'
import { validateName } from '../validators/postValidator'
import * as service from '../services/workspaceService'
import * as media from '../services/mediaService'
import * as connect from '../services/connectService'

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

// ---- Continue with Facebook ----

/** GET ?redirect=<app callback URL>&state=<random> -> { url } to send the person to Facebook. */
export async function connectUrl(req: Request, id: string) {
  await service.owned(await requireUser(req), id)
  const q = new URL(req.url).searchParams
  return json({ url: connect.loginUrl(callbackUrl(req, q.get('redirect')), q.get('state') ?? '') })
}

/** POST { code, redirect } -> { pages, ticket } */
export async function connectFinish(req: Request, id: string) {
  const w = await service.owned(await requireUser(req), id)
  const b = await readJson(req)
  if (typeof b.code !== 'string' || !b.code) throw new AppError(400, 'Facebook didn’t send a sign-in code. Please try again.')
  return json(await connect.finish(w.id, b.code, callbackUrl(req, b.redirect)))
}

/** POST { ticket, pageId } -> the connected names */
export async function connectChoose(req: Request, id: string) {
  const w = await service.owned(await requireUser(req), id)
  const b = await readJson(req)
  return json(await connect.choose(w.id, String(b.ticket ?? ''), String(b.pageId ?? '')))
}

/** Facebook only returns to the exact address registered in the Meta app: our own /connect/callback (APP_URL on servers). */
function callbackUrl(req: Request, asked: unknown): string {
  const ours = `${process.env.APP_URL ?? new URL(req.url).origin}/connect/callback`
  if (asked !== ours) throw new AppError(400, 'Please start connecting from Muhurat itself.')
  return ours
}
