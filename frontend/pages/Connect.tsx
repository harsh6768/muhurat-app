// Onboarding step 2 (and Settings › Connect): check the Instagram setup, then Continue with Facebook.
import { CheckCircle2 } from 'lucide-react'
import { Fragment, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { skipConnect, startFacebookLogin } from '../lib/connect'
import { useWorkspace } from '../lib/workspace'

const CHECKS = [
  { title: 'Your Instagram is a Business or Creator account', how: 'In Instagram: your profile › ☰ menu › Settings and activity › Account type and tools › Switch to professional account.' },
  { title: 'It is linked to your Facebook Page', how: 'In Instagram: Edit profile › Page › Connect or create a Page. Pick the Page for your business.' },
  { title: 'You are an admin of that Page', how: 'On Facebook: open the Page › Settings › Page setup › Page access. Your name should have full control.' },
]

export default function Connect() {
  const { workspace } = useWorkspace()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const connected = workspace.channels.length > 0
  const go = () => { setBusy(true); setError(''); startFacebookLogin(workspace.id).catch((e: Error) => { setError(e.message); setBusy(false) }) }

  return (
    <div style={{ maxWidth: 620 }}>
      {!connected && <p className="label">Step 2 of 2</p>}
      <div className="top"><h1>{connected ? 'Instagram and Facebook' : 'Connect Instagram and Facebook'}</h1></div>
      {connected ? (
        <section className="panel" style={{ marginBottom: 16 }}>
          <dl className="kv">
            {workspace.channels.map((c) => <Fragment key={c.kind}><dt>{c.kind === 'instagram' ? 'Instagram' : 'Facebook Page'}</dt><dd>{c.name}</dd></Fragment>)}
          </dl>
          <p className="small muted" style={{ marginBottom: 0 }}>To post from a different Page, connect again and pick it.</p>
        </section>
      ) : (
        <p className="muted" style={{ marginTop: -6 }}>Muhurat posts for you through Facebook, which owns Instagram. You sign in with Facebook once and pick your business Page. We never see your password.</p>
      )}

      <section className="panel" style={{ marginBottom: 16 }}>
        <h2>Before you start</h2>
        <ul className="checks">
          {CHECKS.map((c) => (
            <li key={c.title}>
              <CheckCircle2 size={20} aria-hidden />
              <details><summary>{c.title}</summary><p className="small muted">{c.how}</p></details>
            </li>
          ))}
        </ul>
      </section>

      {error && <p className="error">{error}</p>}
      <div className="actions">
        <button className="btn primary" disabled={busy} onClick={go}>{busy ? 'Opening Facebook…' : connected ? 'Connect again' : 'Continue with Facebook'}</button>
        {!connected && <button className="btn" onClick={() => { skipConnect(); navigate('/') }}>Skip for now</button>}
      </div>
      <p className="small muted">You can remove access any time in Facebook: Settings › Business integrations.</p>
    </div>
  )
}
