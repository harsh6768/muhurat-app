// SQL for workspaces (businesses) and their connected accounts. Only this layer talks to the database.
import type { Channel, Workspace } from '../../shared/types'
import { sql } from '../db'

type Row = { id: string; name: string; feed_token: string; owner_id: string }

const withChannels = async (w: Row): Promise<Workspace> => ({ id: w.id, name: w.name, feedToken: w.feed_token, channels: await channels(w.id) })

export async function create(name: string, ownerId: string, ownerName: string, feedToken: string): Promise<Workspace> {
  const [w] = await sql<Row[]>`insert into workspaces (name, owner_id, owner_name, feed_token) values (${name}, ${ownerId}, ${ownerName}, ${feedToken}) returning *`
  return withChannels(w)
}

export async function listByOwner(ownerId: string): Promise<Workspace[]> {
  const rows = await sql<Row[]>`select * from workspaces where owner_id = ${ownerId} order by created_at`
  return Promise.all(rows.map(withChannels))
}

/** The workspace, only if this person owns it. */
export async function getOwned(id: string, ownerId: string): Promise<Workspace | null> {
  const [w] = await sql<Row[]>`select * from workspaces where id = ${id} and owner_id = ${ownerId}`
  return w ? withChannels(w) : null
}

export async function getByFeedToken(token: string): Promise<{ id: string; name: string } | null> {
  const [w] = await sql<Row[]>`select id, name from workspaces where feed_token = ${token}`
  return w ?? null
}

export async function channels(workspaceId: string): Promise<Channel[]> {
  return sql<Channel[]>`select kind, name from channels where workspace_id = ${workspaceId} order by kind desc`
}

/** A connected account with its encrypted token, for the worker. */
export async function channelSecret(workspaceId: string, kind: Channel['kind']) {
  const [c] = await sql<{ external_id: string; token_enc: string }[]>`select external_id, token_enc from channels where workspace_id = ${workspaceId} and kind = ${kind}`
  return c ?? null
}

export async function saveChannel(workspaceId: string, kind: Channel['kind'], externalId: string, name: string, tokenEnc: string) {
  await sql`insert into channels (workspace_id, kind, external_id, name, token_enc) values (${workspaceId}, ${kind}, ${externalId}, ${name}, ${tokenEnc})
    on conflict (workspace_id, kind) do update set external_id = excluded.external_id, name = excluded.name, token_enc = excluded.token_enc`
}
