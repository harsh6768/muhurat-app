// Trip mode home: past trips and a button to plan a new one.
import { Plane } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Trip } from '../../shared/types'
import { useLoad } from '../lib/api'
import { useWorkspace } from '../lib/workspace'

export default function Trips() {
  const { workspace } = useWorkspace()
  const { data: trips, error } = useLoad<Trip[]>(`/workspaces/${workspace.id}/trips`)
  return (
    <div style={{ maxWidth: 720 }}>
      <div className="top"><h1>Trips</h1><Link className="btn primary" to="/trips/new">+ Plan a trip</Link></div>
      <p className="muted" style={{ marginTop: -6 }}>Back from a trip with hundreds of photos? Add them all at once. Muhurat groups them by day, makes the posts, and spreads them over the coming days.</p>
      {error && <p className="error">{error}</p>}
      {trips && !trips.length && (
        <div className="panel empty"><Plane size={28} aria-hidden /><p>No trips yet.</p><Link className="btn primary" to="/trips/new">Plan your first trip</Link></div>
      )}
      <div className="list">
        {trips?.map((t) => (
          <Link key={t.id} to={`/trips/${t.id}`} className="trip-row">
            <b>{t.name}</b>
            <span className="small muted">{t.posts} posts · {t.posted} posted{t.drafts ? ` · ${t.drafts} to approve` : ''}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
