// The business, its connected accounts, and the private calendar link.
import { useState } from 'react'
import type { Workspace } from '../../shared/types'
import { signOut } from '../lib/auth'
import { saveWorkspaceId, useWorkspace } from '../lib/workspace'

export default function Settings({ workspaces }: { workspaces: Workspace[] }) {
  const { workspace } = useWorkspace()
  const [copied, setCopied] = useState(false)
  const feed = `${location.origin}/api/calendar/${workspace.feedToken}.ics`
  const copy = () => navigator.clipboard.writeText(feed).then(() => setCopied(true), () => setCopied(false))
  const account = (kind: 'instagram' | 'facebook') => workspace.channels.find((c) => c.kind === kind)

  return (
    <>
      <div className="top"><h1>Settings</h1></div>
      <div className="stack" style={{ maxWidth: 640 }}>
        <section className="panel">
          <h2>{workspace.name}</h2>
          {workspaces.length > 1 && (
            <label className="field"><span>Switch business</span>
              <select id="switch" className="input" value={workspace.id} onChange={(e) => { saveWorkspaceId(e.target.value); location.assign('/') }}>
                {workspaces.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            </label>
          )}
          <dl className="kv">
            <dt>Instagram</dt><dd>{account('instagram')?.name ?? 'Not connected'}</dd>
            <dt>Facebook Page</dt><dd>{account('facebook')?.name ?? 'Not connected'}</dd>
          </dl>
          {/* shortcut: accounts are connected by us (npm run add-channel) until Meta approves "Connect with Facebook". */}
          {(!account('instagram') || !account('facebook')) && <p className="small muted">Connecting with one click comes soon. Until then, message us and we'll connect your accounts.</p>}
        </section>

        <section className="panel">
          <h2>Calendar on your phone</h2>
          <p className="small muted" style={{ marginTop: 0 }}>Add this private link to Google Calendar ("From URL") or your iPhone calendar ("Add subscribed calendar"). Your posts show up there. Keep it private: anyone with the link can see your plans.</p>
          <div className="copy">
            <input id="feed" className="input" readOnly value={feed} onFocus={(e) => e.target.select()} aria-label="Calendar link" />
            <button className="btn" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
          </div>
        </section>

        <button className="btn" style={{ justifySelf: 'start' }} onClick={() => signOut().then(() => location.assign('/'))}>Sign out</button>
      </div>
    </>
  )
}
