// The homepage signed-out visitors see. Purple Muhurat look (night aubergine, lavender, marigold for the moment) with
// the full detail a first-time visitor needs: a 3D phone scene, real situations, a live posting timetable, a numbered
// list of what you get, the real app playing, three steps, one post's journey, pricing and questions.
// Every "Start free" signs in with Google. Only built features are promised; unbuilt ones say "Coming soon".
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Clock } from 'lucide-react'
import Logo from '../components/Logo'
import { Demo, Dial, MEDIA, Timetable } from '../components/HomeParts'
import { signInWithGoogle } from '../lib/auth'
import '../home.css'

const PAINS = [
  ['“Arre, I forgot to post the Diwali offer.”', 'Plan the whole month in one sitting. Muhurat remembers every post, so you don’t have to.'],
  ['“8 PM is when they scroll. I’m at dinner.”', 'Pick 8:00 PM once. It goes out at 8:00 PM sharp, with your phone in your pocket.'],
  ['“The Goa photos are still in my gallery.”', 'Add the whole album. Trip mode makes one post for each day and spreads them out.'],
]

const WHO = ['Boutiques', 'Bakeries', 'Salons', 'Cafés', 'Photographers', 'Wedding planners', 'Jewellers', 'Home chefs', 'Gyms', 'Travel creators']

const INDEX = [
  ['A month on one page', 'Every post on a calendar, marked draft, waiting for OK, approved or posted. Empty weeks show up before they happen.', 'Calendar'],
  ['Reels, photos, carousels', 'One caption, one time, and it goes to Instagram and your Facebook Page together. Or just one of them.', 'Up to 10 photos'],
  ['Checked before it’s saved', 'Instagram’s limits are checked while you write, so nothing fails at 8 PM because of a long caption.', '2,200 characters · 30 hashtags'],
  ['Nothing goes out without your OK', 'Posts wait for your tap. Changed your mind? Move it back to draft, any time before it goes.', 'Approvals'],
  ['On time, and never twice', 'If Instagram has a bad minute, Muhurat tries again. Each post goes out once, even if something restarts.', 'Up to 3 tries'],
  ['Your plan in your phone’s calendar', 'One private link for Google Calendar or iPhone. Scheduled posts sit next to your meetings and update by themselves.', 'Calendar link'],
  ['Trip mode', 'Back from Goa with 200 photos? Add them all. One carousel per day, a Reel per video, spread over the coming days.', 'Whole albums'],
]

const STEPS = [
  ['Connect your Page', 'Sign in with Google, then continue with Facebook and pick your business Page. Your Instagram comes with it.'],
  ['Plan the month', 'Upload Reels, photos and carousels, write captions in English, Hindi or Hinglish, and pick a time for each.'],
  ['Relax at 8 PM', 'Approve, and you’re done. Muhurat posts to Instagram and Facebook at the minute you picked.'],
]

const JOURNEY = [
  ['Draft', 'Monday, 10 minutes', 'Upload the Reel, write the caption, pick Sunday 8:00 PM.'],
  ['Waiting for OK', 'Whenever it suits you', 'Look at the preview once more, on your phone or laptop.'],
  ['Approved', 'One tap', 'It’s locked in. Move it back to draft if plans change.'],
  ['Posted', 'Sunday, 8:00 PM sharp', 'Live on Instagram and Facebook, while you were at dinner.'],
]

const FAQ = [
  ['Does my Instagram need to be a Business account?', "Yes. It must be a Business or Creator account linked to your Facebook Page. That's Instagram's rule for any app that posts for you. Switching is free and takes a minute, and we show you how."],
  ['Will you see my password?', 'No. You sign in on Facebook’s own page and choose which Page Muhurat may post to. You can remove access any time in Facebook settings.'],
  ['What if a post fails?', 'Muhurat tries again two more times. If it still can’t post, the post shows “Needs a look” with the reason, and you can try again with one tap.'],
  ['Can I post only to Facebook, or only to Instagram?', 'Yes. Each post can go to one or both.'],
  ['Do I need to keep my laptop on?', 'No. Muhurat posts from our servers, so your phone and laptop can be off.'],
]

const G = <span className="g"><svg width="12" height="12" viewBox="0 0 48 48" aria-hidden><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.8 6C12.3 13.6 17.6 9.5 24 9.5z" /><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4 7.1-10 7.1-17.5z" /><path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.3.8-4.7l-7.8-6C1 16.5 0 20.1 0 24s1 7.5 2.6 10.7l7.8-6z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.4 0-11.7-4.1-13.6-9.8l-7.8 6C6.6 42.6 14.6 48 24 48z" /></svg></span>

const d = (ms: number) => ({ animationDelay: `${ms}ms` })
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Scroll motion: .reveal fades up once on screen, [data-speed] drifts (parallax), #steps draws its line as you scroll. */
function useScrollMotion(root: React.RefObject<HTMLDivElement>) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    const reveals = el.querySelectorAll('.reveal')
    if (reduced()) { reveals.forEach((r) => r.classList.add('in')); el.style.setProperty('--p', '1'); return }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' })
    reveals.forEach((r) => io.observe(r))
    const movers = Array.from(el.querySelectorAll<HTMLElement>('[data-speed]'))
    const steps = el.querySelector<HTMLElement>('#steps')
    let raf = 0
    const tick = () => {
      raf = 0
      const mid = innerHeight / 2
      for (const m of movers) {
        const r = m.getBoundingClientRect()
        if (r.bottom < -200 || r.top > innerHeight + 200) continue
        m.style.transform = `translate3d(0,${((r.top + r.height / 2 - mid) * Number(m.dataset.speed)).toFixed(1)}px,0)`
      }
      if (steps) {
        const r = steps.getBoundingClientRect()
        steps.style.setProperty('--p', String(Math.min(1, Math.max(0, (innerHeight * 0.8 - r.top) / (r.height * 0.7)))))
      }
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick) }
    tick()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => { io.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf) }
  }, [root])
}

/** The hero picture in 3D: a tilted phone playing a Reel, the clock behind it, and the post's moments floating in
 *  front at different depths. It leans towards the pointer on laptops and drifts gently on its own. */
function Phone3D() {
  const stage = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const s = stage.current
    if (!s || reduced() || !window.matchMedia('(hover: hover)').matches) return
    let raf = 0
    const move = (e: PointerEvent) => {
      const r = s.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => { s.style.setProperty('--ry', `${(-16 + x * 18).toFixed(2)}deg`); s.style.setProperty('--rx', `${(8 - y * 12).toFixed(2)}deg`) })
    }
    const leave = () => { s.style.removeProperty('--ry'); s.style.removeProperty('--rx') }
    const hero = s.closest('.hero') as HTMLElement
    hero.addEventListener('pointermove', move)
    hero.addEventListener('pointerleave', leave)
    return () => { hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerleave', leave); cancelAnimationFrame(raf) }
  }, [])

  return (
    <div className="stage3d" ref={stage} aria-hidden>
      <div className="rig">
        <div className="layer dial3d"><Dial /></div>
        <div className="layer floor" />
        <div className="layer phone3d">
          <div className="edge" />
          <div className="body"><div className="screen">
            <video src={MEDIA + 'reel.mp4'} poster={MEDIA + 'reel-poster.jpg'} autoPlay muted loop playsInline preload="metadata" />
            <div className="igbar"><i />Sample Reel</div>
          </div></div>
        </div>
        <div className="layer card3d c1">
          <span className="k"><Clock size={14} /> Scheduled</span>
          <b>Sunday, 8:00 PM</b>
          <span className="s">Reel · Instagram + Facebook</span>
        </div>
        <div className="layer card3d c2">
          <span className="k ok"><span className="tick"><Check size={13} /></span> Posted on time</span>
          <b className="big">8:00<small> PM IST</small></b>
          <span className="s">Instagram ✓ · Facebook Page ✓</span>
        </div>
        <div className="layer chip3d">Waiting for your OK</div>
      </div>
    </div>
  )
}

export default function Home() {
  const [error, setError] = useState('')
  const root = useRef<HTMLDivElement>(null)
  useScrollMotion(root)
  const start = () => { setError(''); signInWithGoogle('/').catch((e: Error) => setError(e.message)) }
  const Start = () => <button className="hbtn pri big" onClick={start}>{G}Start free with Google<ArrowRight size={17} aria-hidden /></button>

  return (
    <div className="home" ref={root}>
      <a className="skip" href="#main">Skip to content</a>
      <header className="topbar"><div className="wrap">
        <a className="logo" href="/"><Logo size={28} /><span>Muhurat</span></a>
        <nav aria-label="Sections"><a href="#week">How it works</a><a href="#index">What you get</a><a href="#app">See the app</a><a href="#price">Pricing</a><a href="#faq">Questions</a></nav>
        <div className="right"><button className="signin" onClick={start}>Sign in</button><button className="hbtn pri" onClick={start}>Start free</button></div>
      </div></header>

      <main id="main">
        <section className="hero">
          <div data-speed="0.25" className="hero-glow" aria-hidden />
          <div className="wrap herogrid">
            <div className="hero-copy">
              <p className="rise badge" style={d(0)}><Clock size={14} aria-hidden /> Instagram and Facebook scheduler, made in India</p>
              <h1 className="rise" style={d(60)}>Pick the minute.<br /><em>We post it.</em></h1>
              <p className="rise lead" style={d(140)}>Plan a month of Reels, photos and carousels in one sitting. Muhurat posts each one to Instagram and your Facebook Page at the exact minute you chose, in Indian time, while your phone stays in your pocket.</p>
              <div className="rise ctas" style={d(220)}>
                <Start />
                <a className="hbtn ghost big" href="#app">See the app</a>
              </div>
              <ul className="rise trust" style={d(300)}>
                {['Free during early access', 'No card needed', 'Set up in about 5 minutes'].map((t) => <li key={t}><Check size={15} aria-hidden />{t}</li>)}
              </ul>
              {error && <p className="err" role="alert">{error}</p>}
            </div>
            <div className="rise hero-art" style={d(240)}><Phone3D /></div>
          </div>
        </section>

        <section className="pains" aria-labelledby="pains-h">
          <div className="wrap">
            <h2 id="pains-h" className="script reveal">Sound familiar?</h2>
            <div className="pgrid">
              {PAINS.map(([q, a], i) => (
                <div key={q} className="reveal" style={{ transitionDelay: `${i * 120}ms` }}>
                  <p className="q">{q}</p>
                  <p>{a}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="ribbon">
            <p className="sr">Made for boutiques, bakeries, salons, cafés, photographers, wedding planners, jewellers, home chefs, gyms and travel creators.</p>
            <div className="track" aria-hidden>{[...WHO, ...WHO].map((w, i) => <span key={i}>{w}</span>)}</div>
          </div>
        </section>

        <section id="week" className="hweek"><div className="wrap split">
          <div className="reveal">
            <h2>Your week, planned once. Posted on its own.</h2>
            <p className="sub">This is what a boutique’s week looks like in Muhurat. Each post knows its day and minute. The next one counts down live.</p>
            <ul className="facts">
              <li><span><b>Tap any post</b> to see what happens to it.</span></li>
              <li><span><b>Move it</b> to another evening with one tap.</span></li>
              <li><span><b>Every time is IST</b>, whatever your laptop says.</span></li>
            </ul>
          </div>
          <div className="reveal" style={{ transitionDelay: '120ms' }}><Timetable /></div>
        </div></section>

        <section id="index" className="index"><div className="wrap">
          <div className="head reveal">
            <h2>Seven things it does. Nothing you won’t use.</h2>
          </div>
          <ol className="ilist">
            {INDEX.map(([t, desc, m], i) => (
              <li key={t} className="reveal">
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                <h3>{t}</h3>
                <p>{desc}</p>
                <span className="meta">{m}</span>
              </li>
            ))}
          </ol>
        </div></section>

        <section id="app" className="app"><div className="wrap">
          <div className="head reveal split-head">
            <h2>The real app, not a mock-up.</h2>
            <p className="sub">Pick a part of the app. It points at each thing on the screen and says what it does. Laptop screens on a laptop, phone screens on a phone.</p>
          </div>
          <div className="reveal"><Demo /></div>
        </div></section>

        <section className="how"><div className="wrap" id="steps">
          <div className="head reveal"><h2>Three steps, then get back to your business.</h2></div>
          <svg className="path" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden>
            <path d="M10 30 C 180 -10, 320 70, 500 30 S 820 -10, 990 30" pathLength="1" />
          </svg>
          <ol className="three">
            {STEPS.map(([t, b], i) => (
              <li key={t} className="reveal" style={{ transitionDelay: `${i * 140}ms` }}>
                <span className="n">{i + 1}</span>
                <h3>{t}</h3>
                <p>{b}</p>
              </li>
            ))}
          </ol>
        </div></section>

        <section className="journey"><div className="wrap">
          <div className="head reveal">
            <h2>What happens to one post.</h2>
            <p className="sub">Every post moves through the same four stops, and the calendar shows where each one is.</p>
          </div>
          <ol className="stops">
            {JOURNEY.map(([s, w, p], i) => (
              <li key={s} className="reveal" style={{ ['--i' as string]: i, transitionDelay: `${i * 120}ms` }}>
                <span className="spill">{s}</span>
                <b>{w}</b>
                <p>{p}</p>
              </li>
            ))}
          </ol>
        </div></section>

        <section className="made"><div className="wrap">
          <div className="head reveal"><h2>Built for businesses in India.</h2></div>
          <div className="mgrid">
            <div className="reveal lift card"><h3>Indian time, always</h3><p>Every time you pick and see is IST. No time zone maths, even if your laptop says otherwise.</p></div>
            <div className="reveal lift card" style={{ transitionDelay: '100ms' }}><h3>Write how your customers talk</h3><p>English, Hindi or Hinglish. Captions and hashtags go out exactly as you typed them.</p></div>
            <div className="reveal lift card" style={{ transitionDelay: '200ms' }}><h3>Pricing in rupees</h3><p>Free in early access. Paid plans, when they come, will be in rupees with GST bills.</p></div>
          </div>
          <div className="mgrid mtwo">
            <div className="reveal card dash"><h3>WhatsApp approval <span className="soon">Coming soon</span></h3><p>Get the week’s posts on WhatsApp and approve them there.</p></div>
            <div className="reveal card dash" style={{ transitionDelay: '100ms' }}><h3>Festival reminders <span className="soon">Coming soon</span></h3><p>Diwali, Holi and wedding season on your calendar, so you plan early.</p></div>
          </div>
        </div></section>

        <section id="price"><div className="wrap">
          <div className="price reveal">
            <div data-speed="-0.08" className="price-dial" aria-hidden><Dial /></div>
            <div>
              <h2>Everything, free, while we build it with our first businesses.</h2>
              <p className="amt">₹0<small>a month, during early access</small></p>
              <p className="sub">We’ll tell you well before anything changes.</p>
            </div>
            <ul>
              {['Instagram and a Facebook Page', 'Reels, photos and carousels', 'The monthly calendar and approvals', 'Automatic retries and post history', 'A calendar link for your phone', 'Trip mode for whole albums'].map((t) => <li key={t}>{t}<span>Included</span></li>)}
            </ul>
          </div>
        </div></section>

        <section id="faq"><div className="wrap faqgrid">
          <h2 className="reveal">Things businesses usually ask.</h2>
          <div className="faq reveal">
            {FAQ.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div></section>

        <section className="end">
          <div data-speed="-0.1" className="end-dial" aria-hidden><Dial /></div>
          <div className="wrap reveal">
            <p className="script">Har post, sahi muhurat mein.</p>
            <h2>Pick the time once. We’ll be there at that minute.</h2>
            <p className="sub">Sign in with Google, connect your Page, and plan your first post in about five minutes.</p>
            <Start />
          </div>
        </section>
      </main>

      <footer><div className="wrap">
        <div className="fbrand"><a className="logo" href="/"><Logo size={24} /><span>Muhurat</span></a><p lang="hi-Latn">Har post, sahi muhurat mein.</p></div>
        <nav aria-label="Footer"><a href="#week">How it works</a><a href="#index">What you get</a><a href="#app">See the app</a><a href="#price">Pricing</a><a href="#faq">Questions</a></nav>
        <span className="fcopy">© {new Date().getFullYear()} Muhurat. Made in India.</span>
      </div></footer>
    </div>
  )
}
