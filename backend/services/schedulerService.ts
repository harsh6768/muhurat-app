// Posts every approved post whose time has come. backend/worker.ts runs this once a minute (docs/scheduler.md).
// Rules: a post is claimed before it is sent, so it never goes out twice; Instagram failing means a retry (2 more tries,
// 2 then 10 minutes later); once Instagram has it, it is never retried, and a Facebook failure is only noted.
import type { Post } from '../../shared/types'
import { istWhen } from '../../shared/time'
import { decrypt } from '../crypto'
import { postFacebook, postInstagram } from '../meta/graph'
import * as posts from '../repositories/postRepository'
import * as workspaces from '../repositories/workspaceRepository'

export const MAX_TRIES = 3
const RETRY_MINUTES = [2, 10]

export interface Publishers { instagram: typeof postInstagram; facebook: typeof postFacebook }

async function secret(workspaceId: string, kind: 'instagram' | 'facebook') {
  const c = await workspaces.channelSecret(workspaceId, kind)
  if (!c) throw new Error(`${kind === 'instagram' ? 'Instagram' : 'Facebook'} isn’t connected. Connect it in Settings, then try again.`)
  return { id: c.external_id, token: decrypt(c.token_enc) }
}

/** Sends one claimed post. Never throws: the outcome is saved on the post and in its History. */
export async function publish(post: Post, send: Publishers): Promise<'posted' | 'retry' | 'failed'> {
  await posts.addEvent(post.id, 'Posting started')
  let instagramId: string | null = null
  try {
    if (post.toInstagram) {
      const ig = await secret(post.workspaceId, 'instagram')
      instagramId = await send.instagram(post, ig.id, ig.token)
      await posts.addEvent(post.id, 'Live on Instagram')
    }
  } catch (e) {
    return failTry(post, (e as Error).message)
  }
  let facebookId: string | null = null, note: string | null = null
  if (post.toFacebook) {
    try {
      const fb = await secret(post.workspaceId, 'facebook')
      facebookId = await send.facebook(post, fb.id, fb.token)
      await posts.addEvent(post.id, 'Live on Facebook')
    } catch (e) {
      if (!instagramId) return failTry(post, (e as Error).message) // Facebook only: retry like Instagram
      note = `Facebook failed: ${(e as Error).message}`
      await posts.addEvent(post.id, note)
    }
  }
  await posts.markPosted(post.id, instagramId, facebookId, note)
  return 'posted'
}

async function failTry(post: Post, error: string): Promise<'retry' | 'failed'> {
  const tries = post.attempts + 1
  const giveUp = tries >= MAX_TRIES
  const wait = RETRY_MINUTES[Math.min(tries, RETRY_MINUTES.length) - 1]
  await posts.markTryFailed(post.id, error, giveUp, wait)
  await posts.addEvent(post.id, giveUp
    ? `Failed after ${MAX_TRIES} tries: ${error}`
    : `Try ${tries} failed: ${error} Trying again at ${istWhen(new Date(Date.now() + wait * 60_000).toISOString())}.`)
  return giveUp ? 'failed' : 'retry'
}

/** One round: mark stuck posts failed, then send everything due. Returns what happened, for the log. */
export async function runOnce(send: Publishers = { instagram: postInstagram, facebook: postFacebook }) {
  await posts.heartbeat()
  for (const id of await posts.failStuck()) await posts.addEvent(id, 'Posting stopped halfway. Check Instagram before trying again.')
  const due = await posts.claimDue()
  const results: Record<string, string> = {}
  for (const p of due) results[p.id] = await publish(p, send)
  return results
}
