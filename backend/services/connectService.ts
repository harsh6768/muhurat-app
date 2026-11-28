// "Continue with Facebook": the business signs in with Facebook (Facebook Login for Business), picks a Page,
// and we save that Page and its Instagram account. Works for people with a role on the Meta app until app review passes.
import { decrypt, encrypt } from '../crypto'
import { AppError } from '../errors'
import { saveChannel } from '../repositories/workspaceRepository'

type Fetch = typeof fetch
const API = 'https://graph.facebook.com/v21.0'
const TICKET_MINUTES = 30

export interface PageChoice { id: string; name: string; instagram: string | null }

function app() {
  const { META_APP_ID: id, META_APP_SECRET: secret, META_CONFIG_ID: config } = process.env
  if (!id || !secret) throw new AppError(503, 'Facebook connect isn’t set up yet. Add META_APP_ID and META_APP_SECRET (docs/setup.md).')
  return { id, secret, config }
}

/** Where to send the person to sign in with Facebook. `state` comes back unchanged, so the app can check it. */
export function loginUrl(redirectUri: string, state: string): string {
  const { id, config } = app()
  const url = new URL('https://www.facebook.com/v21.0/dialog/oauth')
  url.search = new URLSearchParams({ client_id: id, redirect_uri: redirectUri, state, response_type: 'code',
    // A Login for Business configuration lists the permissions; without one, ask for them directly.
    ...(config ? { config_id: config } : { scope: 'pages_show_list,pages_read_engagement,pages_manage_posts,instagram_basic,instagram_content_publish,business_management' }) }).toString()
  return url.href
}

const get = async (path: string, params: Record<string, string>, f: Fetch) => {
  const url = new URL(API + path)
  url.search = new URLSearchParams(params).toString()
  const res = await f(url)
  const body = await res.json() as Record<string, unknown> & { error?: { message?: string } }
  if (!res.ok || body.error) throw new AppError(502, `Facebook said: ${body.error?.message ?? res.status}`)
  return body
}

type PageRow = { id: string; name: string; instagram_business_account?: { id: string; username?: string } }

/** Swaps Facebook's one-time code for a long-lived token, lists the person's Pages, and returns them with a
 *  short-lived encrypted ticket that holds the token (it never reaches the browser readable). */
export async function finish(workspaceId: string, code: string, redirectUri: string, f: Fetch = fetch) {
  const { id, secret } = app()
  const short = await get('/oauth/access_token', { client_id: id, client_secret: secret, redirect_uri: redirectUri, code }, f)
  const long = await get('/oauth/access_token', { grant_type: 'fb_exchange_token', client_id: id, client_secret: secret, fb_exchange_token: String(short.access_token) }, f)
  const token = String(long.access_token)
  const { data = [] } = await get('/me/accounts', { fields: 'id,name,instagram_business_account{id,username}', limit: '100', access_token: token }, f) as { data?: PageRow[] }
  const pages: PageChoice[] = data.map((p) => ({ id: p.id, name: p.name, instagram: p.instagram_business_account ? `@${p.instagram_business_account.username ?? p.instagram_business_account.id}` : null }))
  const ticket = encrypt(JSON.stringify({ token, workspaceId, until: Date.now() + TICKET_MINUTES * 60_000 }))
  return { pages, ticket }
}

/** Saves the chosen Page and its Instagram account. The Page token (read with a long-lived user token) doesn't expire. */
export async function choose(workspaceId: string, ticket: string, pageId: string, f: Fetch = fetch) {
  let t: { token: string; workspaceId: string; until: number }
  try { t = JSON.parse(decrypt(ticket)) } catch { throw new AppError(400, 'Please connect with Facebook again.') }
  if (t.workspaceId !== workspaceId || t.until < Date.now()) throw new AppError(400, 'That took a while. Please connect with Facebook again.')
  if (!/^\d+$/.test(pageId)) throw new AppError(400, 'Pick one of your Pages.')
  const page = await get(`/${pageId}`, { fields: 'name,access_token,instagram_business_account{id,username}', access_token: t.token }, f) as unknown as PageRow & { access_token: string }
  const ig = page.instagram_business_account
  if (!ig) throw new AppError(400, `"${page.name}" has no Instagram Business account linked. Link one in Instagram (Settings › Account type and tools), then try again.`)
  await saveChannel(workspaceId, 'facebook', pageId, page.name, encrypt(page.access_token))
  await saveChannel(workspaceId, 'instagram', ig.id, `@${ig.username ?? ig.id}`, encrypt(page.access_token))
  return { facebook: page.name, instagram: `@${ig.username ?? ig.id}` }
}
