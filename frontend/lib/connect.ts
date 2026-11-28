// Starting "Continue with Facebook": a random state is kept for this tab and checked when Facebook sends the person back.
import { api } from './api'

const KEY = 'muhurat.connect'
export const callbackUrl = () => `${location.origin}/connect/callback`

export async function startFacebookLogin(workspaceId: string) {
  const state = crypto.randomUUID()
  try { sessionStorage.setItem(KEY, JSON.stringify({ state, workspaceId })) } catch { /* checked on return */ }
  const { url } = await api<{ url: string }>(`/workspaces/${workspaceId}/connect?redirect=${encodeURIComponent(callbackUrl())}&state=${state}`)
  location.assign(url)
}

/** The business this return belongs to, or null if the state doesn't match the one this tab started with. */
export function checkReturn(state: string | null): string | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
    sessionStorage.removeItem(KEY)
    return saved && state && saved.state === state ? saved.workspaceId : null
  } catch { return null }
}

const SKIP = 'muhurat.connect.skipped'
export const skippedConnect = () => { try { return localStorage.getItem(SKIP) === '1' } catch { return false } }
export const skipConnect = () => { try { localStorage.setItem(SKIP, '1') } catch { /* asks again next time */ } }
