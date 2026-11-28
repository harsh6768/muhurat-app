// Connects an Instagram account and Facebook Page to a workspace with a token you already have (for example
// Padharoji's never-expiring system-user token). Until "Connect with Facebook" is built, this is how accounts are added.
//   WORKSPACE_ID=... IG_USER_ID=... FB_PAGE_ID=... META_TOKEN=... npm run add-channel
import { encrypt } from './crypto'
import { call } from './meta/graph'
import { saveChannel } from './repositories/workspaceRepository'
import { sql } from './db'

const { WORKSPACE_ID, IG_USER_ID, FB_PAGE_ID, META_TOKEN } = process.env
if (!WORKSPACE_ID || !META_TOKEN || !(IG_USER_ID || FB_PAGE_ID)) throw new Error('Set WORKSPACE_ID, META_TOKEN and IG_USER_ID and/or FB_PAGE_ID.')

if (IG_USER_ID) {
  const { username } = await call(`/${IG_USER_ID}`, { fields: 'username' }, META_TOKEN, 'GET')
  await saveChannel(WORKSPACE_ID, 'instagram', IG_USER_ID, `@${username}`, encrypt(META_TOKEN))
  console.log(`Instagram connected: @${username}`)
}
if (FB_PAGE_ID) {
  // The Page's own token posts to the Page; read with the system-user token, it doesn't expire either.
  const { name, access_token } = await call(`/${FB_PAGE_ID}`, { fields: 'name,access_token' }, META_TOKEN, 'GET')
  await saveChannel(WORKSPACE_ID, 'facebook', FB_PAGE_ID, String(name), encrypt(String(access_token)))
  console.log(`Facebook Page connected: ${name}`)
}
await sql.end()
