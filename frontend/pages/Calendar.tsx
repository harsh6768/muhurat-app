// Home: laptop shows the month grid; phone shows a week strip and that week's posts as a list.
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { istClock, istParts } from '../../shared/time'
import type { Post, PostStatus } from '../../shared/types'
import StatusPill from '../components/StatusPill'
import { useLoad } from '../lib/api'
import { addDays, addMonths, monthGrid, monthName, mondayOf, todayIst, weekday } from '../lib/dates'
import { useWorkspace } from '../lib/workspace'

const KIND = { image: 'Photo', carousel: 'Carousel', reel: 'Reel' }
const LEGEND: PostStatus[] = ['draft', 'waiting', 'approved', 'posted', 'failed']
const title = (p: Post) => p.caption.split('\n')[0] || KIND[p.type]

export default function Calendar() {
  const { workspace } = useWorkspace()
  const today = todayIst()
  const [anchor, setAnchor] = useState(today)
  const ym = anchor.slice(0, 7)
  const { data: posts = [], error } = useLoad<Post[]>(`/workspaces/${workspace.id}/posts?month=${ym}`)

  const byDay = new Map<string, Post[]>()
  for (const p of posts) { const d = istParts(p.postAt).date; byDay.set(d, [...(byDay.get(d) ?? []), p]) }
  const waiting = posts.filter((p) => p.status === 'waiting').length
  const failed = posts.filter((p) => p.status === 'failed').length
  const week = Array.from({ length: 7 }, (_, i) => addDays(mondayOf(anchor), i))

  return (
    <>
      {/* laptop header */}
      <div className="top month-only">
        <div className="row">
          <h1>{monthName(ym)}</h1>
          <button className="iconbtn" aria-label="Previous month" onClick={() => setAnchor(addMonths(anchor, -1))}><ChevronLeft size={18} /></button>
          <button className="iconbtn" aria-label="Next month" onClick={() => setAnchor(addMonths(anchor, 1))}><ChevronRight size={18} /></button>
          {ym !== today.slice(0, 7) && <button className="btn" onClick={() => setAnchor(today)}>Today</button>}
        </div>
        <Link className="btn primary" to="/new">+ New post</Link>
      </div>
      {/* phone header */}
      <div className="top week-only">
        <h1>{monthName(ym)}</h1>
        <div className="row">
          <button className="iconbtn" aria-label="Previous week" onClick={() => setAnchor(addDays(anchor, -7))}><ChevronLeft size={18} /></button>
          <button className="iconbtn" aria-label="Next week" onClick={() => setAnchor(addDays(anchor, 7))}><ChevronRight size={18} /></button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {(waiting > 0 || failed > 0) && (
        <div className="banner">
          <span>
            {waiting > 0 && <><b>{waiting} {waiting === 1 ? 'post is' : 'posts are'} waiting for your OK.</b> </>}
            {failed > 0 && <><b>{failed} failed.</b> Open {failed === 1 ? 'it' : 'them'} to try again.</>}
          </span>
        </div>
      )}

      <div className="month" role="grid" aria-label={monthName(ym)}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d} className="dow">{d}</div>)}
        {monthGrid(ym).map(({ date, inMonth }) => (
          <div key={date} className={`day${inMonth ? '' : ' out'}${date === today ? ' today' : ''}`}>
            <span className="num">{Number(date.slice(8))}</span>
            {(byDay.get(date) ?? []).map((p) => (
              <Link key={p.id} to={`/posts/${p.id}`} className={`chip s-${p.status}`} title={title(p)}>{istClock(p.postAt)} {title(p)}</Link>
            ))}
          </div>
        ))}
      </div>
      <div className="legend month-only">{LEGEND.map((s) => <StatusPill key={s} status={s} />)}</div>

      <div className="agenda-wrap">
        <div className="week">
          {week.map((d) => (
            <button key={d} className={`wd${d === anchor ? ' on' : ''}`} onClick={() => setAnchor(d)} aria-pressed={d === anchor}>
              {weekday(d)}<b>{Number(d.slice(8))}</b>{byDay.has(d) ? <div className="dot" /> : <div style={{ height: 8 }} />}
            </button>
          ))}
        </div>
        {week.some((d) => byDay.has(d)) ? week.filter((d) => byDay.has(d)).map((d) => (
          <section key={d} style={{ marginBottom: 14 }}>
            <p className="label">{weekday(d)} {Number(d.slice(8))}{d === today ? ' · Today' : ''}</p>
            <div className="list">{byDay.get(d)!.map((p) => <PostRow key={p.id} post={p} />)}</div>
          </section>
        )) : <p className="empty">Nothing planned this week.<br /><Link to="/new">Plan a post</Link></p>}
      </div>
    </>
  )
}

export function Thumb({ post }: { post: Post }) {
  return post.type === 'reel'
    ? <video className="thumb" src={`${post.media[0]}#t=1`} muted playsInline preload="metadata" aria-hidden />
    : <img className="thumb" src={post.media[0]} alt="" loading="lazy" />
}

function PostRow({ post }: { post: Post }) {
  const where = [post.toInstagram && 'Instagram', post.toFacebook && 'Facebook'].filter(Boolean).join(' + ')
  return (
    <Link to={`/posts/${post.id}`} className="item">
      <Thumb post={post} />
      <div style={{ minWidth: 0 }}>
        <h3>{title(post)}</h3>
        <p>{istClock(post.postAt)} · {KIND[post.type]} · {where}</p>
        <StatusPill status={post.status} />
      </div>
    </Link>
  )
}
