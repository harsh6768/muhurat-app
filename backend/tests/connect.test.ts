import { describe, expect, it, vi } from 'vitest'
import { encrypt } from '../crypto'
import { channelSecret, create } from '../repositories/workspaceRepository'
import { choose, finish, loginUrl } from '../services/connectService'

process.env.TOKEN_KEY ||= 'a'.repeat(64)
process.env.META_APP_ID = 'app1'
process.env.META_APP_SECRET = 'secret1'

/** A fake Graph API: answers by path. */
const meta = (answers: Record<string, unknown>) => vi.fn(async (url: URL | RequestInfo) => {
  const u = new URL(String(url))
  const key = u.pathname.replace('/v21.0', '') + (u.searchParams.get('grant_type') ? '?long' : '')
  return new Response(JSON.stringify(answers[key] ?? { error: { message: `no fake for ${key}` } }), { status: answers[key] ? 200 : 400 })
})

describe('Continue with Facebook', () => {
  it('builds the login link with the configuration and state', () => {
    process.env.META_CONFIG_ID = 'cfg9'
    const url = new URL(loginUrl('http://localhost:5173/connect/callback', 'nonce1'))
    expect(url.searchParams.get('config_id')).toBe('cfg9')
    expect(url.searchParams.get('state')).toBe('nonce1')
    expect(url.searchParams.get('client_id')).toBe('app1')
  })

  it('swaps the code for a long-lived token and lists Pages with their Instagram', async () => {
    const f = meta({
      '/oauth/access_token': { access_token: 'short' },
      '/oauth/access_token?long': { access_token: 'long' },
      '/me/accounts': { data: [{ id: '10', name: 'Padharoji', instagram_business_account: { id: '20', username: 'padharoji.co.in' } }, { id: '11', name: 'Old page' }] },
    })
    const { pages, ticket } = await finish('w1', 'code1', 'http://x/connect/callback', f)
    expect(pages).toEqual([{ id: '10', name: 'Padharoji', instagram: '@padharoji.co.in' }, { id: '11', name: 'Old page', instagram: null }])
    expect(ticket).not.toContain('long') // the token is encrypted
    expect(new URL(String(f.mock.calls[2][0])).searchParams.get('access_token')).toBe('long')
  })

  it('refuses a ticket for another business or an old one', async () => {
    const other = encrypt(JSON.stringify({ token: 't', workspaceId: 'w2', until: Date.now() + 60_000 }))
    await expect(choose('w1', other, '10')).rejects.toThrow('connect with Facebook again')
    const old = encrypt(JSON.stringify({ token: 't', workspaceId: 'w1', until: Date.now() - 1 }))
    await expect(choose('w1', old, '10')).rejects.toThrow('connect with Facebook again')
    await expect(choose('w1', 'garbage', '10')).rejects.toThrow('connect with Facebook again')
  })

  it.skipIf(!process.env.DATABASE_URL)('saves the Page and its Instagram with the Page token', async () => {
    const w = await create('Test', `o${Math.random()}`, 'Harsh', `t${Math.random()}`)
    const ticket = encrypt(JSON.stringify({ token: 'long', workspaceId: w.id, until: Date.now() + 60_000 }))
    const f = meta({ '/10': { name: 'Padharoji', access_token: 'page-token', instagram_business_account: { id: '20', username: 'padharoji.co.in' } } })
    expect(await choose(w.id, ticket, '10', f)).toEqual({ facebook: 'Padharoji', instagram: '@padharoji.co.in' })
    expect((await channelSecret(w.id, 'instagram'))?.external_id).toBe('20')
    const noIg = meta({ '/11': { name: 'Old page', access_token: 'p' } })
    await expect(choose(w.id, ticket, '11', noIg)).rejects.toThrow('no Instagram Business account')
  })
})
