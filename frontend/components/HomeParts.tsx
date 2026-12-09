// Pieces of the homepage: the live app demo (real screens with a spotlight, tap and label) and the clock dial.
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

