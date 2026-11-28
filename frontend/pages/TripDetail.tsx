// One trip: its posts in order, and Approve all.
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { istWhen } from '../../shared/time'
import type { Post, Trip } from '../../shared/types'
import StatusPill from '../components/StatusPill'
import { api, useLoad } from '../lib/api'

const KIND = { image: 'Photo', carousel: 'Carousel', reel: 'Reel' }

export default function TripDetail() {
  const { id } = useParams()
  const { data, error, reload } = useLoad<{ trip: Trip; posts: Post[] }>(`/trips/${id}`)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [fail, setFail] = useState('')
  if (error) return <p className="error">{error}</p>
  if (!data) return null
  const { trip, posts } = data

  async function approveAll() {
    setBusy(true); setFail(''); setNote('')
    try {
      const r = await api<{ approved: number; skipped: number }>(`/trips/${trip.id}/approve`, { method: 'POST' })
      setNote(`Approved ${r.approved} ${r.approved === 1 ? 'post' : 'posts'}. They will go out on their dates.` +
        (r.skipped ? ` ${r.skipped} ${r.skipped === 1 ? 'was' : 'were'} skipped because the time has passed. Open ${r.skipped === 1 ? 'it' : 'them'} to pick a new time.` : ''))
      reload()
    } catch (e) { setFail((e as Error).message) }
    setBusy(false)
  }

  return (
    <div style={{ maxWidth: 720 }}>
      <p className="small"><Link to="/trips">Trips</Link> ›</p>
      <div className="top">
        <h1>{trip.name}</h1>
        {trip.drafts > 0 && <button className="btn primary" disabled={busy} onClick={approveAll}>{busy ? 'Approving…' : `Approve all ${trip.drafts}`}</button>}
      </div>
      <p className="muted" style={{ marginTop: -6 }}>
        {trip.posts} posts · {trip.posted} posted{trip.drafts ? ` · ${trip.drafts} waiting for your OK` : ''}.
        {trip.drafts > 0 && ' Open any post to change its caption, photos or time before you approve.'}
      </p>
      {note && <p className="banner" role="status">{note}</p>}
      {fail && <p className="error">{fail}</p>}
      <div className="list">
        {posts.map((p) => (
          <Link key={p.id} to={`/posts/${p.id}`} className="item">
            {p.type === 'reel'
              ? <video className="thumb" src={`${p.media[0]}#t=1`} muted playsInline preload="metadata" aria-hidden />
              : <img className="thumb" src={p.media[0]} alt="" loading="lazy" />}
            <div>
              <h3>{p.caption.split('\n')[0] || KIND[p.type]}</h3>
              <p>{istWhen(p.postAt)} · {KIND[p.type]}{p.type === 'carousel' ? ` of ${p.media.length}` : ''}</p>
              <StatusPill status={p.status} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
