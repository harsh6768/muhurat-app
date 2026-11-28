// Rules for workspaces (businesses). Each person sees only the workspaces they own.
import { randomBytes } from 'node:crypto'
import type { Workspace } from '../../shared/types'
import type { User } from '../auth'
import { AppError } from '../errors'
import * as repo from '../repositories/workspaceRepository'

export const mine = (user: User) => repo.listByOwner(user.id)

export const create = (user: User, name: string) => repo.create(name, user.id, user.name, randomBytes(16).toString('hex'))

/** The workspace if this person owns it; a 404 otherwise (same answer for "not yours" and "doesn't exist"). */
export async function owned(user: User, id: string): Promise<Workspace> {
  const w = /^[0-9a-f-]{36}$/i.test(id) ? await repo.getOwned(id, user.id) : null
  if (!w) throw new AppError(404, 'That business wasn’t found.')
  return w
}
