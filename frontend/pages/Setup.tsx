// First visit: name the business.
import { useState, type FormEvent } from 'react'
import type { Workspace } from '../../shared/types'
import Logo from '../components/Logo'
import { api } from '../lib/api'
import { saveWorkspaceId } from '../lib/workspace'

export default function Setup({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    try { saveWorkspaceId((await api<Workspace>('/workspaces', { body: { name } })).id); onDone() }
    catch (err) { setError((err as Error).message); setBusy(false) }
  }
  return (
    <main className="center">
      <div style={{ justifySelf: 'center' }}><Logo size={56} /></div>
      <p className="label" style={{ margin: 0 }}>Step 1 of 2</p>
      <h1>Welcome to Muhurat</h1>
      <p className="muted">What's your business called? This is the name on your calendar.</p>
      <form onSubmit={submit} style={{ display: 'grid', gap: 12, textAlign: 'left' }}>
        <label className="field"><span>Business name</span>
          <input id="ws-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Rangrez Studio" maxLength={80} required />
        </label>
        <button className="btn primary" disabled={busy || !name.trim()}>Continue</button>
        {error && <p className="error">{error}</p>}
      </form>
    </main>
  )
}
