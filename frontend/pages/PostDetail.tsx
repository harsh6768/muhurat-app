// Everything about one post: media, caption, details, history, and what you can do with it now.
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { istWhen } from '../../shared/time'
import type { Post, PostEvent } from '../../shared/types'
import StatusPill from '../components/StatusPill'
import { api, useLoad } from '../lib/api'
import { useWorkspace } from '../lib/workspace'

const KIND = { image: 'Photo', carousel: 'Carousel', reel: 'Reel' }

/** The buttons each status offers. Labels say exactly what happens. */
const ACTIONS: Record<Post['status'], { action: string; label: string; primary?: boolean }[]> = {
  draft: [{ action: 'approve', label: 'Approve and schedule', primary: true }, { action: 'send', label: 'Mark as waiting for OK' }],
  waiting: [{ action: 'approve', label: 'Approve and schedule', primary: true }, { action: 'unapprove', label: 'Back to draft' }],
  approved: [{ action: 'unapprove', label: 'Back to draft' }],
  posting: [],
  posted: [],
  failed: [{ action: 'retry', label: 'Try again', primary: true }],
}

export default function PostDetail() {
  const { id } = useParams()
  const { workspace } = useWorkspace()
  const navigate = useNavigate()
  const { data, error, reload } = useLoad<{ post: Post; events: PostEvent[] }>(`/posts/${id}`)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (error) return <p className="error">{error} <Link to="/">Back to the calendar</Link></p>
  if (!data) return null
  const { post, events } = data
  const title = post.caption.split('\n')[0] || KIND[post.type]
  const editable = !['posting', 'posted'].includes(post.status)
  const channel = (kind: 'instagram' | 'facebook') => workspace.channels.find((c) => c.kind === kind)?.name

  async function act(action: string) {
    setBusy(true); setActionError('')
    try { await api(`/posts/${post.id}/${action}`, { method: 'POST' }); reload() } catch (e) { setActionError((e as Error).message) }
    setBusy(false)
  }
  async function remove() {
    setBusy(true)
    try { await api(`/posts/${post.id}`, { method: 'DELETE' }); navigate('/') } catch (e) { setActionError((e as Error).message); setBusy(false) }
  }

  return (
    <>
      <div className="top">
        <div style={{ minWidth: 0 }}>
          <p className="small muted" style={{ margin: 0 }}><Link to="/">Calendar</Link> › {istWhen(post.postAt)}</p>
          <h1 style={{ overflowWrap: 'anywhere' }}>{title}</h1>
        </div>
        <StatusPill status={post.status} />
      </div>

      {post.status === 'failed' && post.error && <p className="error">{post.error}</p>}
      {post.status === 'posted' && post.error && <p className="error">{post.error}</p>}
      {actionError && <p className="error">{actionError}</p>}

      <div className="actions" style={{ marginBottom: 16 }}>
        {ACTIONS[post.status].map((a) => (
          <button key={a.action} className={`btn${a.primary ? ' primary' : ''}`} disabled={busy} onClick={() => act(a.action)}>{a.label}</button>
        ))}
        {editable && <Link className="btn" to={`/posts/${post.id}/edit`}>Edit</Link>}
        {post.status !== 'posting' && (confirmDelete
          ? <><button className="btn danger" disabled={busy} onClick={remove}>Yes, delete{post.status === 'posted' ? ' from Muhurat' : ''}</button><button className="btn" onClick={() => setConfirmDelete(false)}>Keep it</button></>
          : <button className="btn danger" onClick={() => setConfirmDelete(true)}>Delete</button>)}
      </div>
      {confirmDelete && post.status === 'posted' && <p className="small muted">This removes it from your calendar only. It stays on Instagram and Facebook.</p>}

      <div className="detail">
        <div>
          {post.type === 'reel'
            ? <video src={post.media[0]} controls muted loop playsInline />
            : <div className="carousel">{post.media.map((u, i) => <img key={u} src={u} alt={`Photo ${i + 1} of ${post.media.length}`} />)}</div>}
          {post.media.length > 1 && <p className="small muted" style={{ textAlign: 'center' }}>{post.media.length} photos, swipe to see all</p>}
        </div>
        <div className="stack">
          <section className="panel"><h2>Caption</h2><div className="caption">{post.caption || <span className="muted">No caption</span>}</div></section>
          <section className="panel"><h2>Details</h2>
            <dl className="kv">
              <dt>Type</dt><dd>{KIND[post.type]}{post.type === 'reel' ? ', also in feed' : ''}</dd>
              <dt>Posts at</dt><dd>{istWhen(post.postAt)} IST</dd>
              <dt>Instagram</dt><dd>{post.toInstagram ? channel('instagram') ?? 'Not connected yet' : 'No'}{post.instagramId ? ' · live' : ''}</dd>
              <dt>Facebook</dt><dd>{post.toFacebook ? channel('facebook') ?? 'Not connected yet' : 'No'}{post.facebookId ? ' · live' : ''}</dd>
              {post.tripId && <><dt>Trip</dt><dd><Link to={`/trips/${post.tripId}`}>See the whole trip</Link></dd></>}
            </dl>
          </section>
          <section className="panel"><h2>History</h2>
            <ol className="timeline">
              {events.map((e, i) => <li key={i}><div><b>{e.what}</b><small>{istWhen(e.at)}{e.by ? ` · ${e.by}` : ''}</small></div></li>)}
              {post.status === 'approved' && <li><div><b>Posts {istWhen(post.postAt)}</b><small>Automatically, no need to keep the app open</small></div></li>}
            </ol>
          </section>
        </div>
      </div>
    </>
  )
}
