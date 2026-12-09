// The homepage signed-out visitors see. The top of the page is a live demo of the real app: pick a feature and it
// points at each part of the screen and says what it does. Every "Start free" signs in with Google.
// Only built features are promised; WhatsApp approval and festival reminders are marked "Coming soon".
import { useEffect, useRef, useState } from 'react'
import Logo from '../components/Logo'
import { signInWithGoogle } from '../lib/auth'
import { DEMO, stepsOf } from '../lib/homeDemo'
import '../home.css'

const STEP_MS = 2800
const MEDIA = `${import.meta.env.BASE_URL}home/`

const JOURNEY = [
  { s: 'Draft', t: 'Monday, 10 minutes', p: 'Upload the Reel, write the caption, pick Sunday 8:00 PM.' },
  { s: 'Waiting for OK', t: 'Whenever it suits you', p: 'Look at the preview once more, on your phone or laptop.' },
  { s: 'Approved', t: 'One tap', p: 'It is locked in. Changed your mind? Move it back to draft.' },
  { s: 'Posted', t: 'Sunday, 8:00 PM sharp', p: 'Live on Instagram and Facebook, while you are at dinner.' },
]

const FAQ = [
  ['Does my Instagram need to be a Business account?', "Yes. It must be a Business or Creator account and linked to your Facebook Page. That's Instagram's rule for any app that posts for you. Switching is free and takes a minute, and we show you how."],
  ['Will you see my password?', 'No. You sign in on Facebook’s own page and choose which Page Muhurat may post to. You can remove access any time in Facebook settings.'],
  ['What if a post fails?', 'Muhurat tries again two more times. If it still can’t post, the post shows “Needs a look” with the reason, and you can try again with one tap.'],
  ['Can I post only to Facebook, or only to Instagram?', 'Yes. Each post can go to one or both.'],
  ['Do I need to keep my laptop on?', 'No. Muhurat posts from our servers, so your phone and laptop can be off.'],
]

const G = <span className="g"><svg width="12" height="12" viewBox="0 0 48 48" aria-hidden><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.8 6C12.3 13.6 17.6 9.5 24 9.5z" /><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4 7.1-10 7.1-17.5z" /><path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.3.8-4.7l-7.8-6C1 16.5 0 20.1 0 24s1 7.5 2.6 10.7l7.8-6z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.4 0-11.7-4.1-13.6-9.8l-7.8 6C6.6 42.6 14.6 48 24 48z" /></svg></span>

/** The real app, playing: tabs for each feature, a spotlight and tap on each part of the screen, with a label. */
function Demo() {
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
function Dial({ className = '' }: { className?: string }) {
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

export default function Home() {
  const [error, setError] = useState('')
  const start = () => { setError(''); signInWithGoogle('/').catch((e: Error) => setError(e.message)) }
  const Start = ({ label = 'Start free with Google' }: { label?: string }) => <button className="hbtn pri big" onClick={start}>{G}{label}</button>

  return (
    <div className="home">
      <nav><div className="wrap">
        <a className="logo" href="/"><Logo size={28} />Muhurat</a>
        <div className="links"><a href="#tour">See the app</a><a href="#journey">How it works</a><a href="#price">Pricing</a><a href="#faq">FAQ</a></div>
        <div className="right"><button className="signin" onClick={start}>Sign in</button><button className="hbtn pri" onClick={start}>Start free</button></div>
      </div></nav>

      <header className="hero"><Dial /><div className="wrap">
        <p className="tagline" lang="hi-Latn">Har post, sahi muhurat mein.</p>
        <h1>Plan a month of Instagram and Facebook posts in one sitting.</h1>
        <div className="herorow">
          <p className="lead">Muhurat posts your Reels, photos and carousels at the exact time you picked, in Indian time, even when your phone is off. This is the app you get. Pick a feature below to see it.</p>
          <div className="ctas">
            <Start />
            <span className="note">Free during early access. No card needed.</span>
          </div>
        </div>
        {error && <p className="err" role="alert">{error}</p>}
        <div id="tour"><Demo /></div>
      </div></header>

      <section id="journey"><div className="wrap">
        <h2>What happens to one post.</h2>
        <p className="sub">Every post moves through the same four steps, and you can see on the calendar where each one is.</p>
        <div className="journey">
          <ol className="steps4">
            {JOURNEY.map((j, i) => (
              <li key={j.s} style={{ ['--i' as string]: i }}>
                <span className="jpill">{j.s}</span>
                <b>{j.t}</b>
                <p>{j.p}</p>
              </li>
            ))}
          </ol>
          <div className="stage">
            <div className="phone"><div className="screen">
              <video src={MEDIA + 'reel.mp4'} poster={MEDIA + 'reel-poster.jpg'} autoPlay muted loop playsInline preload="metadata" />
              <div className="igbar"><i />padharoji</div>
            </div></div>
            <div className="ticket">
              <small>Posted on time</small>
              <div className="time">8:00<span>PM IST</span></div>
              <small>Sunday, 29 November</small>
              <ul><li>Instagram Reel <b>✓</b></li><li>Facebook Page <b>✓</b></li></ul>
            </div>
          </div>
        </div>
        <div className="sure">
          <div><h3>If Instagram has a bad minute</h3><p>Muhurat tries again, up to three times. If it still can’t post, you see why in plain words and can retry with one tap.</p></div>
          <div><h3>Never posted twice</h3><p>Each post goes out once, even if something restarts in the middle.</p></div>
          <div><h3>Instagram’s rules, checked early</h3><p>2,200 characters, 30 hashtags, up to 10 photos. You find out while writing, not at 8 PM.</p></div>
        </div>
      </div></section>

      <section><div className="wrap">
        <h2>Built for businesses in India.</h2>
        <div className="india">
          <div className="card"><h3>Indian time, always</h3><p>Every time you pick and see is in IST. No time zone maths, even if your laptop says otherwise.</p></div>
          <div className="card"><h3>Write how your customers talk</h3><p>English, Hindi or Hinglish captions and hashtags. Muhurat posts them exactly as you typed them.</p></div>
          <div className="card"><h3>Fair pricing in rupees</h3><p>Free while we are in early access. When paid plans come, they will be in rupees, with GST bills.</p></div>
        </div>
        <div className="india india2">
          <div className="card dash"><h3>WhatsApp approval <span className="soon">Coming soon</span></h3><p>Get the week's posts on WhatsApp and approve them from there.</p></div>
          <div className="card dash"><h3>Festival reminders <span className="soon">Coming soon</span></h3><p>See Diwali, Holi and wedding season on your calendar, so you plan early.</p></div>
        </div>
      </div></section>

      <section><div className="wrap">
        <h2>Ready in about five minutes.</h2>
        <ol className="steps">
          <li><h3>Sign in with Google</h3><p>No new password to remember.</p></li>
          <li><h3>Connect with Facebook</h3><p>Pick your business Page. Your Instagram comes with it, if it is a Business or Creator account linked to that Page.</p></li>
          <li><h3>Plan your first post</h3><p>Upload, write, pick a time. Done.</p></li>
        </ol>
      </div></section>

      <section id="price"><div className="wrap">
        <div className="price">
          <div>
            <h2>Free while we're in early access.</h2>
            <div className="amt">₹0<small>a month</small></div>
            <p className="sub">We are still building with our first businesses. Use everything free for now. We will tell you well before anything changes.</p>
          </div>
          <ul>
            <li>Instagram and Facebook Page</li>
            <li>Reels, photos and carousels</li>
            <li>Monthly calendar and approvals</li>
            <li>Automatic retries and post history</li>
            <li>Calendar link for your phone</li>
            <li>Trip mode for whole albums</li>
          </ul>
        </div>
      </div></section>

      <section id="faq"><div className="wrap faqgrid">
        <h2>Good to know.</h2>
        <div className="faq">
          {FAQ.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </div></section>

      <div className="end"><Dial className="small" /><div className="wrap">
        <h2>Pick the time once. We'll be there.</h2>
        <Start />
      </div></div>

      <footer><div className="wrap">
        <div className="fbrand"><a className="logo" href="/"><Logo size={24} />Muhurat</a><p lang="hi-Latn">Har post, sahi muhurat mein.</p></div>
        <div className="flinks"><a href="#tour">See the app</a><a href="#journey">How it works</a><a href="#price">Pricing</a><a href="#faq">FAQ</a></div>
        <span className="copy">© {new Date().getFullYear()} Muhurat. Made in India.</span>
      </div></footer>
    </div>
  )
}
