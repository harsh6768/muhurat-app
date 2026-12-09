// Pieces of the homepage: the live app demo (real screens with a spotlight, tap and label), the live posting timetable and the clock dial.
import { useEffect, useRef, useState } from 'react'
import { DEMO, stepsOf } from '../lib/homeDemo'

const STEP_MS = 2800
export const MEDIA = `${import.meta.env.BASE_URL}home/`

/** The real app, playing: tabs for each feature, a spotlight and tap on each part of the screen, with a label. */
export function Demo() {
  const [tab, setTab] = useState(0)
  const [step, setStep] = useState(0)
  const [phone, setPhone] = useState(false)
  const [visible, setVisible] = useState(false)
  const [paused, setPaused] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const tabs = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 699px)')
    const set = () => setPhone(mq.matches)
    set(); mq.addEventListener('change', set)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPaused(true)
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 })
    if (box.current) io.observe(box.current)
    return () => { mq.removeEventListener('change', set); io.disconnect() }
  }, [])

  const t = DEMO[tab]
  const frames = phone ? t.phone : t.laptop
  const steps = stepsOf(frames)
  const cur = steps[Math.min(step, steps.length - 1)]
  const playing = visible && !paused

  useEffect(() => {
    if (!playing) return
    const id = setTimeout(() => {
      if (step < steps.length - 1) setStep(step + 1)
      else { setTab((tab + 1) % DEMO.length); setStep(0) }
    }, STEP_MS)
    return () => clearTimeout(id)
  }, [playing, step, tab, steps.length])

  // Keep the playing tab in view when the tab row scrolls sideways (phones), without moving the page.
  useEffect(() => {
    const row = tabs.current, on = row?.children[tab] as HTMLElement | undefined
    if (row && on) row.scrollTo({ left: on.offsetLeft - 8, behavior: 'smooth' })
  }, [tab])

  const pick = (i: number) => { setTab(i); setStep(0) }
  const { x, y, w, h, label } = cur.spot
  const below = y + h < 72
  const cx = phone ? 50 : Math.min(78, Math.max(22, x + w / 2))

  return (
    <div className="demo" ref={box}>
      <div className="dtabs" ref={tabs} role="tablist" aria-label="Features">
        {DEMO.map((d, i) => (
          <button key={d.id} role="tab" aria-selected={i === tab} className={i === tab ? 'on' : ''} onClick={() => pick(i)}>
            {d.name}
            {i === tab && <span className="bar"><i key={`${tab}-${step}-${playing}`} style={{ width: `${(step / steps.length) * 100}%`, ['--to' as string]: `${((step + 1) / steps.length) * 100}%`, ['--d' as string]: `${STEP_MS}ms`, animationPlayState: playing ? 'running' : 'paused' }} /></span>}
          </button>
        ))}
      </div>
      <div className="dbody">
        <div className={phone ? 'device ph' : 'device lap'}>
          {!phone && <div className="chrome"><i /><i /><i /><span>Muhurat</span></div>}
          <div className="screen">
            {frames.map((f, i) => (
              <img key={f.img} src={MEDIA + f.img} alt={i === cur.frame ? `${t.name} screen in Muhurat` : ''} className={i === cur.frame ? 'show' : ''} loading={tab === 0 ? 'eager' : 'lazy'} />
            ))}
            <div className="spot" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }} />
            <div key={`${tab}-${step}`} className="fing" style={{ left: `${x + w / 2}%`, top: `${y + h / 2}%` }} />
            <div key={`l${tab}-${step}`} className={below ? 'call' : 'call up'} style={{ left: `${cx}%`, top: below ? `calc(${y + h}% + 12px)` : undefined, bottom: below ? undefined : `calc(${100 - y}% + 12px)` }}>{label}</div>
          </div>
        </div>
        <div className="dside">
          <h3>{t.name}</h3>
          <p>{t.blurb}</p>
          <ol>
            {steps.map((s, i) => <li key={i}><button className={i === step ? 'on' : ''} onClick={() => setStep(i)}>{s.spot.label}</button></li>)}
          </ol>
          <button className="pause" onClick={() => setPaused(!paused)}>{paused ? 'Play the tour' : 'Pause'}</button>
        </div>
      </div>
    </div>
  )
}

/** A sample week of posts for a boutique, laid out like a printed timetable, counting down live to the next one.
 *  Tap a row to see what happens to it, and move it to another evening slot. Times are always IST. */
type Row = { day: number; hour: number; kind: string; title: string; status?: string }
const WEEK: Row[] = [
  { day: -1, hour: 19, kind: 'Photo', title: 'New lehenga drop, Festive 2026' },
  { day: 0, hour: 12, kind: 'Carousel', title: 'Bridal portraits: December dates open' },
  { day: 1, hour: 20, kind: 'Reel', title: 'Behind the loom, 30 seconds', status: 'Approved' },
  { day: 2, hour: 19, kind: 'Carousel', title: 'Haldi edit, five looks', status: 'Approved' },
  { day: 3, hour: 20, kind: 'Reel', title: 'Sunday, 8 PM: the bridal edit', status: 'Waiting for OK' },
  { day: 5, hour: 18, kind: 'Photo', title: 'Client diaries: a mehendi in Jaipur', status: 'Draft' },
]
const IST = 'Asia/Kolkata'
const fmtDay = new Intl.DateTimeFormat('en-IN', { timeZone: IST, weekday: 'short', day: 'numeric', month: 'short' })
const fmtTime = new Intl.DateTimeFormat('en-IN', { timeZone: IST, hour: 'numeric', minute: '2-digit', hour12: true })
/** Midnight today in India, as a timestamp. */
const istMidnight = (now: number) => {
  const d = new Date(now + 5.5 * 3600e3)
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - 5.5 * 3600e3
}
const left = (ms: number) => {
  const m = Math.max(0, Math.floor(ms / 60000)), dd = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60
  return dd ? `${dd}d ${h}h ${mm}m` : h ? `${h}h ${mm}m` : `${mm}m ${Math.floor((ms % 60000) / 1000)}s`
}

export function Timetable() {
  const [now, setNow] = useState(() => Date.now())
  const [rows, setRows] = useState(WEEK)
  const [open, setOpen] = useState(2)
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id) }, [])
  const base = istMidnight(now)
  const at = (r: Row) => base + r.day * 864e5 + r.hour * 36e5
  const next = rows.findIndex((r) => at(r) > now)
  const status = (r: Row, i: number) => (at(r) <= now ? 'Posted' : i === next ? 'Next' : r.status ?? 'Approved')
  const sel = rows[open]
  const move = (hour: number) => setRows(rows.map((r, i) => (i === open ? { ...r, hour } : r)))

  return (
    <div className="tt" aria-label="Sample posting week">
      <div className="tt-head mono">
        <span>Rangrez Studio · sample week</span>
        <span>Now {fmtTime.format(now)} IST</span>
      </div>
      <ol>
        {rows.map((r, i) => {
          const st = status(r, i)
          return (
            <li key={r.title}>
              <button className={`tt-row${i === open ? ' on' : ''}`} onClick={() => setOpen(i)} aria-expanded={i === open}>
                <span className="mono when">{fmtDay.format(at(r))}<b>{fmtTime.format(at(r))}</b></span>
                <span className="what"><span className="mono kind">{r.kind}</span>{r.title}</span>
                <span className={`mono st st-${st.split(' ')[0].toLowerCase()}`}>{st === 'Next' ? `In ${left(at(r) - now)}` : st}</span>
              </button>
            </li>
          )
        })}
      </ol>
      <div className="tt-foot">
        {at(sel) <= now ? (
          <p>Posted to Instagram and your Facebook Page at {fmtTime.format(at(sel))}. The post’s history shows each step.</p>
        ) : (
          <>
            <p>Goes to Instagram and your Facebook Page on {fmtDay.format(at(sel))} at {fmtTime.format(at(sel))}. If Instagram has a bad minute, Muhurat tries again, up to three times.</p>
            <div className="slots" role="group" aria-label="Move this post">
              <span className="mono">Move to</span>
              {[18, 19, 20, 21].map((h) => <button key={h} className={sel.hour === h ? 'on' : ''} onClick={() => move(h)}>{h - 12} PM</button>)}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
/** The brand picture: a clock face whose hand sweeps to 8 PM, the moment the post goes out. Decorative. */
export function Dial({ className = '' }: { className?: string }) {
  const ticks = Array.from({ length: 60 }, (_, i) => i)
  return (
    <svg className={`dial ${className}`} viewBox="-120 -120 240 240" aria-hidden>
      <circle r="116" className="rim" />
      <circle r="92" className="face" />
      {ticks.map((i) => <line key={i} y1={i % 5 ? -104 : -98} y2="-110" transform={`rotate(${i * 6})`} className={i % 5 ? 'tk' : 'tk big'} />)}
      <path d="M0 -80 A80 80 0 1 1 -69.3 40" className="arc" pathLength="1" />
      <g className="hand"><line y1="12" y2="-72" /><circle r="6" /></g>
      <circle cx="-69.3" cy="40" r="7" className="dot" />
    </svg>
  )
}

