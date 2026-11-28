// New post and edit post. Laptop: form with a live Instagram-style preview beside it. Phone: preview behind a button.
import { ImagePlus, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { fromIst, istParts } from '../../shared/time'
import { LIMITS, type Post, type PostInput, type PostType } from '../../shared/types'
import { api } from '../lib/api'
import { addDays, todayIst } from '../lib/dates'
import { useWorkspace } from '../lib/workspace'

const TYPES: { type: PostType; label: string }[] = [{ type: 'image', label: 'Photo' }, { type: 'carousel', label: 'Carousel' }, { type: 'reel', label: 'Reel' }]
const isVideo = (url: string) => /\.(mp4|mov)$/i.test(url)

export default function PostForm() {
  const { id } = useParams()
  const { workspace } = useWorkspace()
  const navigate = useNavigate()
  const [type, setType] = useState<PostType>('reel')
  const [media, setMedia] = useState<string[]>([])
  const [caption, setCaption] = useState('')
  const [date, setDate] = useState(addDays(todayIst(), 1))
  const [time, setTime] = useState('20:00')
  const [toInstagram, setToInstagram] = useState(true)
  const [toFacebook, setToFacebook] = useState(true)
  const [uploading, setUploading] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [showPreview, setShowPreview] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!id) return
    api<{ post: Post }>(`/posts/${id}`).then(({ post: p }) => {
      setType(p.type); setMedia(p.media); setCaption(p.caption); setToInstagram(p.toInstagram); setToFacebook(p.toFacebook)
      const t = istParts(p.postAt); setDate(t.date); setTime(t.time)
    }, (e: Error) => setError(e.message))
  }, [id])

  const max = type === 'carousel' ? LIMITS.carouselMax : 1
  const hashtags = (caption.match(/#[\p{L}\p{N}_]+/gu) ?? []).length

  async function addFiles(files: FileList | null) {
    setError('')
    const list = Array.from(files ?? []).slice(0, max - media.length)
    setUploading(list.length)
    try {
      for (const file of list) {
        const { url } = await api<{ url: string }>(`/workspaces/${workspace.id}/media`, { file })
        setMedia((m) => [...m, url])
        setUploading((n) => n - 1)
      }
    } catch (e) { setError((e as Error).message) }
    setUploading(0)
    if (fileInput.current) fileInput.current.value = ''
  }

  function changeType(t: PostType) {
    // Photos and a video don't mix, so switching between Reel and photos starts the media over.
    if ((t === 'reel') !== (type === 'reel')) setMedia([])
    else if (t === 'image') setMedia((m) => m.slice(0, 1))
    setType(t)
  }

  async function save(approve: boolean) {
    setBusy(true); setError('')
    const body: PostInput = { type, media, caption, postAt: fromIst(date, time), toInstagram, toFacebook }
    try {
      const post = id ? await api<Post>(`/posts/${id}`, { method: 'PUT', body }) : await api<Post>(`/workspaces/${workspace.id}/posts`, { body })
      if (approve) await api(`/posts/${post.id}/approve`, { method: 'POST' })
      navigate(`/posts/${post.id}`)
    } catch (e) { setError((e as Error).message); setBusy(false) }
  }

  return (
    <>
      <div className="top"><h1>{id ? 'Edit post' : 'New post'}</h1></div>
      <div className="form">
        <div>
          <div className="field"><span>Type</span>
            <div className="seg" role="group" aria-label="Post type">
              {TYPES.map((t) => <button key={t.type} type="button" aria-pressed={type === t.type} onClick={() => changeType(t.type)}>{t.label}</button>)}
            </div>
          </div>

          <div className="field"><span>{type === 'reel' ? 'Video (upright 9:16 works best)' : type === 'carousel' ? `Photos (2 to ${LIMITS.carouselMax})` : 'Photo'}</span>
            <div className="media">
              {media.map((url, i) => (
                <figure key={url}>
                  {isVideo(url) ? <video className="thumb" src={url} muted playsInline /> : <img className="thumb" src={url} alt={`Photo ${i + 1}`} />}
                  <button type="button" aria-label={`Remove ${isVideo(url) ? 'video' : `photo ${i + 1}`}`} onClick={() => setMedia(media.filter((u) => u !== url))}><X size={14} /></button>
                </figure>
              ))}
              {media.length < max && (
                <label className="add">
                  {uploading ? 'Uploading…' : <><ImagePlus size={20} aria-hidden /><br />Add</>}
                  <input ref={fileInput} id="media-file" type="file" hidden multiple={type === 'carousel'} disabled={!!uploading}
                    accept={type === 'reel' ? 'video/mp4,video/quicktime' : 'image/jpeg,image/png'} onChange={(e) => addFiles(e.target.files)} />
                </label>
              )}
            </div>
          </div>

          <label className="field"><span>Caption</span>
            <textarea id="caption" className="input" value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={LIMITS.caption}
              placeholder="Write your caption, with hashtags at the end" />
            <span className="small muted">{caption.length.toLocaleString('en-IN')} of {LIMITS.caption.toLocaleString('en-IN')} characters · {hashtags} of {LIMITS.hashtags} hashtags</span>
          </label>

          <div className="two">
            <label className="field"><span>Date</span><input id="date" className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
            <label className="field"><span>Time (IST)</span><input id="time" className="input" type="time" value={time} onChange={(e) => setTime(e.target.value)} required /></label>
          </div>

          <div className="field"><span>Post to</span>
            <div className="row" style={{ gap: 20 }}>
              <label className="check"><input id="to-ig" type="checkbox" checked={toInstagram} onChange={(e) => setToInstagram(e.target.checked)} />Instagram</label>
              <label className="check"><input id="to-fb" type="checkbox" checked={toFacebook} onChange={(e) => setToFacebook(e.target.checked)} />Facebook Page</label>
            </div>
          </div>

          {error && <p className="error">{error}</p>}
          <div className="actions">
            <button type="button" className="btn preview-toggle" onClick={() => setShowPreview(!showPreview)}>{showPreview ? 'Hide preview' : 'See preview'}</button>
            <button type="button" className="btn" disabled={busy || !!uploading} onClick={() => save(false)}>Save draft</button>
            <button type="button" className="btn primary" disabled={busy || !!uploading} onClick={() => save(true)}>Approve and schedule</button>
          </div>
        </div>

        <div className="preview-col" data-open={showPreview}>
          <p className="label">How it will look</p>
          <Preview handle={workspace.channels.find((c) => c.kind === 'instagram')?.name ?? workspace.name} type={type} media={media} caption={caption} />
        </div>
      </div>
    </>
  )
}

export function Preview({ handle, type, media, caption }: { handle: string; type: PostType; media: string[]; caption: string }) {
  const first = media[0]
  return (
    <div className="ig">
      <div className="ig-h"><span className="av" />{handle.replace(/^@/, '')}</div>
      {!first ? <div className={`frame${type === 'reel' ? ' reel' : ''}`} style={{ background: 'var(--lav-2)' }} />
        : isVideo(first) ? <video className="frame reel" src={first} muted loop autoPlay playsInline />
          : <img className="frame" src={first} alt="" />}
      {media.length > 1 && <p className="small muted" style={{ textAlign: 'center', margin: '6px 0 0' }}>1 of {media.length}, swipe for more</p>}
      <div className="ig-c"><b>{handle.replace(/^@/, '')}</b> {caption || <span className="muted">Your caption shows here.</span>}</div>
    </div>
  )
}
