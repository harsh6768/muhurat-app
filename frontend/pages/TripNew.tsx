// Trip mode, step by step: pick every photo and video from the trip, check the plan, then upload and save as drafts.
// The plan itself comes from shared/tripPlan.ts, so what you see here is exactly what gets saved. Flow: docs/trip-mode.md.
import { ImagePlus, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { exifTakenAt } from '../../shared/exif'
import { istWhen } from '../../shared/time'
import { TRIP_MAX_FILES, TRIP_MAX_POSTS, planTrip, type TripItem } from '../../shared/tripPlan'
import type { PostInput, Trip } from '../../shared/types'
import { api } from '../lib/api'
import { addDays, todayIst } from '../lib/dates'
import { useWorkspace } from '../lib/workspace'

/** The same types and sizes the upload API takes (backend/services/mediaService.ts). */
const OK: Record<string, number> = { 'image/jpeg': 8e6, 'image/png': 8e6, 'video/mp4': 100e6, 'video/quicktime': 100e6 }
const KIND = { image: 'Photo', carousel: 'Carousel', reel: 'Reel' }
const EVERY = [1, 2, 3]

type Picked = TripItem & { file: File; preview: string }

/** When the photo was taken (EXIF), else the file's own date. */
async function readItem(file: File): Promise<Picked> {
  const video = file.type.startsWith('video/')
  const exif = video ? null : exifTakenAt(await file.slice(0, 256 * 1024).arrayBuffer())
  return { key: `${file.name}:${file.size}:${file.lastModified}`, video, takenAt: exif ?? file.lastModified, file, preview: URL.createObjectURL(file) }
}

export default function TripNew() {
  const { workspace } = useWorkspace()
  const navigate = useNavigate()
  const [items, setItems] = useState<Picked[]>([])
  const [skipped, setSkipped] = useState(0)
  const [name, setName] = useState('')
  const [startDate, setStartDate] = useState(addDays(todayIst(), 1))
  const [time, setTime] = useState('19:00')
  const [everyDays, setEveryDays] = useState(1)
  const [toInstagram, setToInstagram] = useState(true)
  const [toFacebook, setToFacebook] = useState(true)
  const [captions, setCaptions] = useState<Record<string, string>>({})
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const uploaded = useRef(new Map<string, string>()) // file key -> public URL, so a retry doesn't upload twice
  const fileInput = useRef<HTMLInputElement>(null)

  const plan = useMemo(() => planTrip(items, { name, startDate, time, everyDays }), [items, name, startDate, time, everyDays])
  const byKey = useMemo(() => new Map(items.map((i) => [i.key, i])), [items])
  useEffect(() => () => items.forEach((i) => URL.revokeObjectURL(i.preview)), []) // eslint-disable-line react-hooks/exhaustive-deps

  async function addFiles(files: FileList | null) {
    setError('')
    const list = Array.from(files ?? [])
    const good = list.filter((f) => OK[f.type] && f.size <= OK[f.type])
    const have = new Set(items.map((i) => i.key))
    const fresh = (await Promise.all(good.map(readItem))).filter((i) => !have.has(i.key)).slice(0, TRIP_MAX_FILES - items.length)
    setSkipped((n) => n + list.length - good.length)
    setItems((old) => [...old, ...fresh])
    if (fileInput.current) fileInput.current.value = ''
  }

  const removePost = (keys: string[]) => setItems((old) => old.filter((i) => !keys.includes(i.key)))

  async function save() {
    setError('')
    if (!name.trim()) return setError('Give the trip a name first.')
    if (!toInstagram && !toFacebook) return setError('Pick Instagram, Facebook or both.')
    if (plan.length > TRIP_MAX_POSTS) return setError(`That makes ${plan.length} posts. A trip can have up to ${TRIP_MAX_POSTS}, so remove some or split it into two trips.`)
    const need = plan.flatMap((p) => p.keys).filter((k) => !uploaded.current.has(k))
    try {
      let done = 0
      for (const key of need) {
        setProgress(`Uploading ${++done} of ${need.length}…`)
        const { url } = await api<{ url: string }>(`/workspaces/${workspace.id}/media`, { file: byKey.get(key)!.file })
        uploaded.current.set(key, url)
      }
      setProgress('Saving the posts…')
      const posts: PostInput[] = plan.map((p) => ({
        type: p.type, caption: captions[p.id] ?? p.caption, postAt: p.postAt, toInstagram, toFacebook,
        media: p.keys.map((k) => uploaded.current.get(k)!),
      }))
      const { trip } = await api<{ trip: Trip }>(`/workspaces/${workspace.id}/trips`, { body: { name: name.trim(), posts } })
      navigate(`/trips/${trip.id}`)
    } catch (e) {
      setError(`${(e as Error).message} Files already uploaded are kept, so tap the button again to carry on.`)
    }
    setProgress('')
  }

  const busy = !!progress
  const last = plan.at(-1)

  return (
    <div className="trip">
      <section className="panel trip-settings">
        <h1 style={{ fontSize: 24, marginBottom: 4 }}>Plan a trip</h1>
        <p className="small muted" style={{ marginTop: 0 }}>Add every photo and video from the trip. Muhurat groups them by the day they were taken and spreads the posts out.</p>
        <label className="field"><span>Trip name</span>
          <input className="input" value={name} maxLength={80} placeholder="Goa with the gang" onChange={(e) => setName(e.target.value)} />
        </label>
        <button type="button" className="btn pick" disabled={busy} onClick={() => fileInput.current?.click()}>
          <ImagePlus size={18} aria-hidden />{items.length ? `Add more (${items.length} picked)` : 'Pick photos and videos'}
        </button>
        <input ref={fileInput} type="file" hidden multiple accept="image/jpeg,image/png,video/mp4,video/quicktime" onChange={(e) => addFiles(e.target.files)} />
        {skipped > 0 && <p className="small muted">{skipped} {skipped === 1 ? 'file was' : 'files were'} left out: only JPG or PNG photos up to 8 MB and MP4 or MOV videos up to 100 MB work.</p>}

        <div className="two" style={{ marginTop: 16 }}>
          <label className="field"><span>First post</span><input className="input" type="date" value={startDate} min={todayIst()} onChange={(e) => e.target.value && setStartDate(e.target.value)} /></label>
          <label className="field"><span>Time (IST)</span><input className="input" type="time" value={time} onChange={(e) => e.target.value && setTime(e.target.value)} /></label>
        </div>
        <div className="field"><span>How often</span>
          <div className="seg" role="group" aria-label="How often">
            {EVERY.map((n) => <button key={n} type="button" aria-pressed={everyDays === n} onClick={() => setEveryDays(n)}>{n === 1 ? 'Daily' : `Every ${n} days`}</button>)}
          </div>
        </div>
        <div className="field"><span>Post to</span>
          <div className="row" style={{ gap: 16 }}>
            <label className="check"><input type="checkbox" checked={toInstagram} onChange={(e) => setToInstagram(e.target.checked)} />Instagram</label>
            <label className="check"><input type="checkbox" checked={toFacebook} onChange={(e) => setToFacebook(e.target.checked)} />Facebook Page</label>
          </div>
        </div>

        {last && <p className="small" style={{ margin: '0 0 12px' }}><b>{plan.length} {plan.length === 1 ? 'post' : 'posts'}</b> from {istWhen(plan[0].postAt)} to {istWhen(last.postAt)}. They are saved as drafts: nothing posts until you approve.</p>}
        {error && <p className="error">{error}</p>}
        <button type="button" className="btn primary wide" disabled={busy || !plan.length} onClick={save}>
          {progress || (plan.length ? `Save ${plan.length} drafts` : 'Save drafts')}
        </button>
      </section>

      <section className="trip-plan" aria-label="The plan">
        {!plan.length && <div className="panel empty"><p>Your plan shows up here: one carousel for each day, and a Reel for each video.</p></div>}
        {plan.map((p, i) => (
          <article key={p.id} className="panel plan-item">
            <div className="plan-head">
              <span className="pill s-draft">Day {p.day} · {p.takenOn}</span>
              <span className="small muted">{KIND[p.type]}{p.type === 'carousel' ? ` of ${p.keys.length}` : ''}</span>
              <button type="button" className="iconbtn" aria-label={`Remove post ${i + 1}`} disabled={busy} onClick={() => removePost(p.keys)}><Trash2 size={16} /></button>
            </div>
            <p className="plan-when">Posts {istWhen(p.postAt)}</p>
            <div className="strip">
              {p.keys.slice(0, 5).map((k) => {
                const it = byKey.get(k)!
                return it.video ? <video key={k} className="thumb" src={`${it.preview}#t=0.5`} muted playsInline preload="metadata" aria-hidden /> : <img key={k} className="thumb" src={it.preview} alt="" />
              })}
              {p.keys.length > 5 && <span className="more">+{p.keys.length - 5}</span>}
            </div>
            <label className="field" style={{ margin: '10px 0 0' }}><span className="small">Caption</span>
              <textarea className="input short" value={captions[p.id] ?? p.caption} disabled={busy} onChange={(e) => setCaptions((c) => ({ ...c, [p.id]: e.target.value }))} />
            </label>
          </article>
        ))}
      </section>
    </div>
  )
}
