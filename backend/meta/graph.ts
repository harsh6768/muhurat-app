// Posts to Instagram and a Facebook Page through Meta's Graph API. Ported from padharoji-social/post.mjs, which has posted
// Padharoji's own feed since Nov 2026. Media must be at public URLs: Meta fetches them itself.
import type { Post } from '../../shared/types'

const API = 'https://graph.facebook.com/v21.0'

type Params = Record<string, string>
type Fetch = typeof fetch

/** One Graph API call. Throws with Meta's own message, which the post's History shows. */
export async function call(path: string, params: Params, token: string, method = 'POST', f: Fetch = fetch) {
  const url = new URL(API + path)
  for (const [k, v] of Object.entries({ ...params, access_token: token })) url.searchParams.set(k, v)
  const res = await f(url, { method })
  const body = await res.json() as Record<string, unknown> & { error?: { message?: string } }
  if (!res.ok || body.error) throw new Error(body.error?.message ?? `Meta said ${res.status}`)
  return body
}

/** Waits until Instagram has processed a video or carousel (up to 10 minutes). */
async function waitReady(id: string, token: string, sleep: (ms: number) => Promise<void>) {
  for (let i = 0; i < 40; i++) {
    const { status_code } = await call(`/${id}`, { fields: 'status_code' }, token, 'GET')
    if (status_code === 'FINISHED') return
    if (status_code === 'ERROR') throw new Error('Instagram could not process this media. Check the file and try again.')
    await sleep(15_000)
  }
  throw new Error('Instagram was still processing after 10 minutes.')
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/** Publishes to Instagram. Returns the new post's id. */
export async function postInstagram(post: Post, igUserId: string, token: string, sleep = wait): Promise<string> {
  const me = `/${igUserId}/media`
  const caption = post.caption
  let id: string
  if (post.type === 'image') id = (await call(me, { image_url: post.media[0], caption }, token)).id as string
  else if (post.type === 'reel') {
    id = (await call(me, { media_type: 'REELS', video_url: post.media[0], caption, share_to_feed: 'true' }, token)).id as string
    await waitReady(id, token, sleep)
  } else {
    const children: string[] = []
    for (const u of post.media) children.push((await call(me, { image_url: u, is_carousel_item: 'true' }, token)).id as string)
    id = (await call(me, { media_type: 'CAROUSEL', children: children.join(','), caption }, token)).id as string
    await waitReady(id, token, sleep)
  }
  return (await call(`/${igUserId}/media_publish`, { creation_id: id }, token)).id as string
}

/** Publishes the same media and caption to a Facebook Page, with the Page's own token. Returns the post or video id. */
export async function postFacebook(post: Post, pageId: string, pageToken: string, f: Fetch = fetch): Promise<string> {
  const fb = (path: string, params: Params) => call(path, params, pageToken, 'POST', f)
  if (post.type === 'image') return (await fb(`/${pageId}/photos`, { url: post.media[0], caption: post.caption })).post_id as string
  if (post.type === 'carousel') {
    // A multi-photo post: upload each photo unpublished, then one feed post with all of them.
    const params: Params = { message: post.caption }
    for (const [i, u] of post.media.entries())
      params[`attached_media[${i}]`] = JSON.stringify({ media_fbid: (await fb(`/${pageId}/photos`, { url: u, published: 'false' })).id })
    return (await fb(`/${pageId}/feed`, params)).id as string
  }
  // Reel: start, let Facebook fetch the file by URL, then publish.
  const { video_id } = await fb(`/${pageId}/video_reels`, { upload_phase: 'start' }) as { video_id: string }
  const res = await f(`https://rupload.facebook.com/video-upload/v21.0/${video_id}`, { method: 'POST', headers: { Authorization: `OAuth ${pageToken}`, file_url: post.media[0] } })
  if (!res.ok) throw new Error(`Facebook didn't take the video (${res.status}).`)
  await fb(`/${pageId}/video_reels`, { upload_phase: 'finish', video_id, video_state: 'PUBLISHED', description: post.caption })
  return video_id
}
