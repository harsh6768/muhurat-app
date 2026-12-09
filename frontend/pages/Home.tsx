// The homepage signed-out visitors see. Written and moving like the Padharoji homepage: a hero that rises in, floating
// cards with parallax, a "Sound familiar?" band, the real app playing, steps drawn as you scroll. Every "Start free"
// signs in with Google. Only built features are promised; WhatsApp approval and festival reminders are "Coming soon".
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, CalendarDays, Check, Clock, Eye, Link2, Plane, RefreshCw } from 'lucide-react'
import Logo from '../components/Logo'
import { Demo, Dial, MEDIA } from '../components/HomeParts'
import { signInWithGoogle } from '../lib/auth'
import '../home.css'

const PAINS = [
  ['“Arre, I forgot to post the Diwali offer.”', 'Plan the whole month in one sitting. Muhurat remembers every post, so you don’t have to.'],
  ['“8 PM is the best time. I’m at dinner.”', 'Pick 8:00 PM once. It goes out at 8:00 PM sharp, with your phone in your pocket.'],
  ['“The Goa photos are still in my gallery.”', 'Add the whole album. Trip mode makes one post for each day and spreads them out.'],
]

const WHO = ['Boutiques', 'Bakeries', 'Salons', 'Cafés', 'Photographers', 'Wedding planners', 'Jewellers', 'Home chefs', 'Gyms', 'Travel creators']

const FEATURES = [
  { icon: CalendarDays, title: 'The whole month on one calendar', text: 'Every post, coloured by where it is: draft, waiting for OK, approved, posted. Empty weeks are easy to spot.', wide: true },
  { icon: Eye, title: 'See it before your followers do', text: 'A preview of the post exactly as it will look on Instagram, caption and all.' },
  { icon: Check, title: 'Nothing goes out without your OK', text: 'Posts wait for your tap. Changed your mind? Move it back to draft.' },
  { icon: RefreshCw, title: 'On time, and never twice', text: 'If Instagram has a bad minute, Muhurat tries again, up to three times. Each post goes out once.' },
  { icon: Link2, title: 'Your plan in your phone’s calendar', text: 'One link for Google Calendar or iPhone. Scheduled posts show up next to your meetings.' },
  { icon: Plane, title: 'Back from a trip? Post all of it', text: 'Drop in every photo and video. One carousel per day, a Reel per video, spread over the coming days.', wide: true },
]

const STEPS = [
  ['Connect your Page', 'Sign in with Google, then continue with Facebook and pick your business Page. Your Instagram comes with it.'],
  ['Plan the month', 'Upload Reels, photos and carousels, write captions in English, Hindi or Hinglish, and pick the time for each.'],
  ['Relax at 8 PM', 'Approve, and you’re done. Muhurat posts to Instagram and Facebook at the minute you picked.'],
]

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

const d = (ms: number) => ({ animationDelay: `${ms}ms` })

/** Scroll motion, as on Padharoji: .reveal fades up once on screen, [data-speed] drifts (parallax), #steps draws its path. */
function useScrollMotion(root: React.RefObject<HTMLDivElement>) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    const reveals = el.querySelectorAll('.reveal')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      reveals.forEach((r) => r.classList.add('in'))
      el.style.setProperty('--p', '1')
      return
    }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -10% 0px' })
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
        const y = (r.top + r.height / 2 - mid) * Number(m.dataset.speed)
        m.style.transform = `translate3d(0,${y.toFixed(1)}px,0) rotate(${m.dataset.rot ?? 0}deg)`
      }
      if (steps) {
        const r = steps.getBoundingClientRect()
        steps.style.setProperty('--p', String(Math.min(1, Math.max(0, (innerHeight * 0.8 - r.top) / (r.height * 0.8)))))
      }
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick) }
    tick()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => { io.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf) }
  }, [root])
}

/** The hero picture: the phone playing a real Reel posted by Muhurat, with the post's moments floating around it. */
function PhoneScene() {
  return (
    <div className="scene">
      <div className="phone"><div className="screen">
        <video src={MEDIA + 'reel.mp4'} poster={MEDIA + 'reel-poster.jpg'} autoPlay muted loop playsInline preload="metadata" />
        <div className="igbar"><i />padharoji</div>
      </div></div>
      <div data-speed="-0.14" data-rot="-3" className="float-card fc1">
        <span className="fc-k"><Clock size={14} /> Scheduled</span>
        <b>Sunday, 8:00 PM</b>
        <span className="fc-s">Reel · Instagram + Facebook</span>
      </div>
      <div data-speed="0.12" data-rot="2.5" className="float-card fc2">
        <span className="fc-k ok"><span className="tick"><Check size={13} /></span> Posted on time</span>
        <b className="big">8:00<small> PM IST</small></b>
        <span className="fc-s">Instagram Reel ✓ · Facebook Page ✓</span>
      </div>
      <div data-speed="0.2" className="float-chip">Waiting for your OK</div>
    </div>
  )
}

export default function Home() {
  const [error, setError] = useState('')
  const root = useRef<HTMLDivElement>(null)
  useScrollMotion(root)
  const start = () => { setError(''); signInWithGoogle('/').catch((e: Error) => setError(e.message)) }
  const Start = ({ label = 'Start free with Google' }: { label?: string }) => <button className="hbtn pri big" onClick={start}>{G}{label}<ArrowRight size={17} /></button>

  return (
    <div className="home" ref={root}>
      <nav><div className="wrap">
        <a className="logo" href="/"><Logo size={28} />Muhurat</a>
        <div className="links"><a href="#tour">See the app</a><a href="#features">Features</a><a href="#how">How it works</a><a href="#price">Pricing</a><a href="#faq">FAQ</a></div>
        <div className="right"><button className="signin" onClick={start}>Sign in</button><button className="hbtn pri" onClick={start}>Start free</button></div>
      </div></nav>

      <header className="hero">
        <div data-speed="0.3" className="hero-dial" aria-hidden><Dial /></div>
        <div className="wrap herogrid">
          <div>
            <div className="rise badge" style={d(0)}><Clock size={14} /> Made for Indian businesses, boutique to bakery</div>
            <h1 className="rise" style={d(60)}>Your Instagram, posted on time. <em>Every time.</em></h1>
            <p className="rise lead" style={d(140)}>Plan a month of Reels, photos and carousels in one sitting. Muhurat posts them to Instagram and your Facebook Page at the exact minute you picked, even when your phone is off. No reminders, no late-night posting, no “I forgot”.</p>
            <div className="rise ctas" style={d(220)}>
              <Start />
              <a className="hbtn ghost big" href="#tour">See the app</a>
            </div>
            <ul className="rise trust" style={d(300)}>
              {['Instagram and Facebook together', 'Always in Indian time', 'Ready in 5 minutes'].map((t) => <li key={t}><Check size={15} />{t}</li>)}
            </ul>
            {error && <p className="err" role="alert">{error}</p>}
          </div>
          <div className="rise" style={d(260)}><div data-speed="0.05"><PhoneScene /></div></div>
        </div>
      </header>

      <section className="pains">
        <div className="wrap">
          <h2 className="script">Sound familiar?</h2>
          <div className="pgrid">
            {PAINS.map(([q, a], i) => (
              <div key={q} className="reveal" style={{ transitionDelay: `${i * 120}ms` }}>
                <div className="q">{q}</div>
                <p>{a}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="ribbon" aria-label="Made for boutiques, bakeries, salons, cafés, photographers and more">
          <div className="track" aria-hidden>{[...WHO, ...WHO].map((w, i) => <span key={i}>{w}</span>)}</div>
        </div>
      </section>

      <section id="tour"><div className="wrap">
        <div className="head reveal">
          <h2>This is the app you get.</h2>
          <p className="sub">Not a mock-up. Pick a feature and watch it work, on the same screens you will use.</p>
        </div>
        <div className="reveal"><Demo /></div>
      </div></section>

      <section id="features"><div className="wrap">
        <div className="head reveal">
          <h2>Everything for posting on time. Nothing you won’t use.</h2>
        </div>
        <div className="bento">
          {FEATURES.map((f, i) => (
            <div key={f.title} className={`reveal lift card${f.wide ? ' wide' : ''}`} style={{ transitionDelay: `${(i % 3) * 100}ms` }}>
              <span className="ic"><f.icon size={20} /></span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </div></section>

      <section id="how" className="how"><div className="wrap" id="steps">
        <div className="head reveal"><h2>Three steps, then get back to your business.</h2></div>
        <svg className="path" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden>
          <path d="M10 30 C 180 -10, 320 70, 500 30 S 820 -10, 990 30" pathLength="1" />
        </svg>
        <ol>
          {STEPS.map(([t, b], i) => (
            <li key={t} className="reveal" style={{ transitionDelay: `${i * 160}ms` }}>
              <div className="n">{i + 1}</div>
              <h3>{t}</h3>
              <p>{b}</p>
            </li>
          ))}
        </ol>
      </div></section>

      <section id="journey"><div className="wrap">
        <div className="head reveal">
          <h2>What happens to one post.</h2>
          <p className="sub">Every post moves through the same four steps, and the calendar shows where each one is.</p>
        </div>
        <ol className="steps4">
          {JOURNEY.map((j, i) => (
            <li key={j.s} className="reveal" style={{ ['--i' as string]: i, transitionDelay: `${i * 120}ms` }}>
              <span className="jpill">{j.s}</span>
              <b>{j.t}</b>
              <p>{j.p}</p>
            </li>
          ))}
        </ol>
      </div></section>

      <section><div className="wrap">
        <div className="head reveal"><h2>Built for businesses in India.</h2></div>
        <div className="india">
          <div className="reveal lift card"><h3>Indian time, always</h3><p>Every time you pick and see is in IST. No time zone maths, even if your laptop says otherwise.</p></div>
          <div className="reveal lift card" style={{ transitionDelay: '100ms' }}><h3>Write how your customers talk</h3><p>English, Hindi or Hinglish captions and hashtags. Muhurat posts them exactly as you typed them.</p></div>
          <div className="reveal lift card" style={{ transitionDelay: '200ms' }}><h3>Fair pricing in rupees</h3><p>Free while we are in early access. When paid plans come, they will be in rupees, with GST bills.</p></div>
        </div>
        <div className="india india2">
          <div className="reveal card dash"><h3>WhatsApp approval <span className="soon">Coming soon</span></h3><p>Get the week's posts on WhatsApp and approve them from there.</p></div>
          <div className="reveal card dash" style={{ transitionDelay: '100ms' }}><h3>Festival reminders <span className="soon">Coming soon</span></h3><p>See Diwali, Holi and wedding season on your calendar, so you plan early.</p></div>
        </div>
      </div></section>

      <section id="price"><div className="wrap">
        <div className="price reveal">
          <div data-speed="-0.1" className="price-dial" aria-hidden><Dial /></div>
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
        <h2 className="reveal">Things businesses usually ask.</h2>
        <div className="faq reveal">
          {FAQ.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </div></section>

      <div className="end">
        <div data-speed="-0.12" className="end-dial" aria-hidden><Dial /></div>
        <div className="wrap reveal">
          <p className="script">Har post, sahi muhurat mein.</p>
          <h2>Pick the time once. We’ll be there.</h2>
          <p className="sub">Sign in with Google and plan your first post in under five minutes.</p>
          <Start />
        </div>
      </div>

      <footer><div className="wrap">
        <div className="fbrand"><a className="logo" href="/"><Logo size={24} />Muhurat</a><p lang="hi-Latn">Har post, sahi muhurat mein.</p></div>
        <div className="flinks"><a href="#tour">See the app</a><a href="#features">Features</a><a href="#how">How it works</a><a href="#price">Pricing</a><a href="#faq">FAQ</a></div>
        <span className="copy">© {new Date().getFullYear()} Muhurat. Made in India.</span>
      </div></footer>
    </div>
  )
}
