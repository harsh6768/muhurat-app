// Calls the API with the signed-in person's token. Errors carry the API's own message, ready to show.
import { useCallback, useEffect, useState } from 'react'
import { accessToken } from './auth'

export async function api<T>(path: string, init: { method?: string; body?: unknown; file?: File } = {}): Promise<T> {
  const token = await accessToken()
  const headers: Record<string, string> = token ? { authorization: `Bearer ${token}` } : {}
  let body: BodyInit | undefined
  if (init.file) { body = init.file; headers['content-type'] = init.file.type }
  else if (init.body !== undefined) { body = JSON.stringify(init.body); headers['content-type'] = 'application/json' }
  const res = await fetch(`/api${path}`, { method: init.method ?? (body ? 'POST' : 'GET'), headers, body })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? 'Something went wrong. Please try again.')
  return data as T
}

/** Loads `path` (again when it changes), with a reload for after changes. */
export function useLoad<T>(path: string | null) {
  const [state, setState] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: !!path })
  const load = useCallback(() => {
    if (!path) return
    setState((s) => ({ ...s, loading: true }))
    api<T>(path).then((data) => setState({ data, loading: false }), (e: Error) => setState({ error: e.message, loading: false }))
  }, [path])
  useEffect(load, [load])
  return { ...state, reload: load }
}
