// Facebook sends the person back here with a one-time code. We list their Pages and they pick the business one.
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { callbackUrl, checkReturn } from '../lib/connect'
import { useWorkspace } from '../lib/workspace'

interface Page { id: string; name: string; instagram: string | null }

export default function ConnectCallback() {
  const { workspace, reload } = useWorkspace()
  const navigate = useNavigate()
  const [pages, setPages] = useState<Page[] | null>(null)
  const [ticket, setTicket] = useState('')
  const [picked, setPicked] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return // the code works once, so never run this twice (React runs effects twice in development)
    started.current = true
    const q = new URLSearchParams(location.search)
    history.replaceState(null, '', '/connect/callback') // the code works once; keep it out of history
    if (q.get('error')) return setError('Facebook sign-in was cancelled. You can try again whenever you like.')
    const workspaceId = checkReturn(q.get('state'))
    if (!workspaceId || workspaceId !== workspace.id) return setError('This sign-in didn’t start here. Please try again from Muhurat.')
    api<{ pages: Page[]; ticket: string }>(`/workspaces/${workspace.id}/connect`, { body: { code: q.get('code'), redirect: callbackUrl() } })
      .then((r) => { setPages(r.pages); setTicket(r.ticket); setPicked(r.pages.find((p) => p.instagram)?.id ?? '') }, (e: Error) => setError(e.message))
  }, [workspace.id])

  async function save() {
    setBusy(true); setError('')
    try { await api(`/workspaces/${workspace.id}/connect/page`, { body: { ticket, pageId: picked } }); reload(); navigate('/') }
    catch (e) { setError((e as Error).message); setBusy(false) }
  }

  return (
    <div style={{ maxWidth: 620 }}>
      <div className="top"><h1>Pick your business Page</h1></div>
      {error && <><p className="error">{error}</p><p><Link className="btn" to="/connect">Try again</Link></p></>}
      {!pages && !error && <p className="muted">Checking with Facebook…</p>}
      {pages && !pages.length && <p className="error">No Facebook Pages came back. Check that you're an admin of your business Page, and that you ticked it when Facebook asked which Pages to share.</p>}
      {pages && pages.length > 0 && (
        <>
          <div className="list" role="radiogroup" aria-label="Facebook Pages">
            {pages.map((p) => (
              <label key={p.id} className={`pick${p.instagram ? '' : ' off'}`}>
                <input type="radio" name="page" value={p.id} disabled={!p.instagram} checked={picked === p.id} onChange={() => setPicked(p.id)} />
                <span><b>{p.name}</b><small>{p.instagram ? `Instagram ${p.instagram}` : 'No Instagram Business account linked'}</small></span>
              </label>
            ))}
          </div>
          {!pages.some((p) => p.instagram) && <p className="small muted">Link your Instagram to one of these Pages (see <Link to="/connect">Before you start</Link>), then connect again.</p>}
          <div className="actions" style={{ marginTop: 16 }}>
            <button className="btn primary" disabled={!picked || busy} onClick={save}>{busy ? 'Connecting…' : 'Connect this Page'}</button>
          </div>
        </>
      )}
    </div>
  )
}
