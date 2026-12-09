// The homepage signed-out visitors see. Editorial print look: warm paper, ink, one sindoor accent, hairline rules on a
// 12-column grid. Each section has its own layout: hero with a live posting timetable, split essay, numbered index,
// the real app playing, a ruled timeline, pricing, FAQ. Every "Start free" signs in with Google.
// Only built features are promised; WhatsApp approval and festival reminders are "Coming soon".
import { useEffect, useRef, useState } from 'react'
import Logo from '../components/Logo'
import { Demo, Timetable } from '../components/HomeParts'
import { signInWithGoogle } from '../lib/auth'
import '../home.css'

const INDEX = [
  ['A month on one page', 'Every post on a calendar, marked draft, waiting for OK, approved or posted. Empty weeks show up before they happen.', 'Calendar'],
  ['Reels, photos, carousels', 'One caption, one time, and it goes to Instagram and your Facebook Page together. Or just one of them.', 'Up to 10 photos'],
  ['Checked before it’s saved', 'Instagram’s limits are checked while you write, so nothing fails at 8 PM for a long caption.', '2,200 characters · 30 hashtags'],
  ['Nothing goes out without your OK', 'Posts wait for your tap. Changed your mind? Move it back to draft, any time before it goes.', 'Approvals'],
  ['On time, and never twice', 'If Instagram has a bad minute, Muhurat tries again. Each post goes out once, even if something restarts.', 'Up to 3 tries'],
  ['Your plan in your phone’s calendar', 'One private link for Google Calendar or iPhone. Scheduled posts sit next to your meetings and update by themselves.', '.ics link'],
  ['Trip mode', 'Back from Goa with 200 photos? Add them all. One carousel per day, a Reel per video, spread over the coming days.', 'Whole albums'],
]

const JOURNEY = [
  ['Draft', 'Monday', 'Upload the Reel, write the caption, pick Sunday 8:00 PM.'],
  ['Waiting for OK', 'Whenever', 'Look at the preview once more, on your phone or laptop.'],
  ['Approved', 'One tap', 'It’s locked in. Move it back to draft if plans change.'],
  ['Posted', 'Sunday, 8:00 PM', 'Live on Instagram and Facebook. You were at dinner.'],
]

const FAQ = [
  ['Does my Instagram need to be a Business account?', "Yes. It must be a Business or Creator account linked to your Facebook Page. That's Instagram's rule for any app that posts for you. Switching is free and takes a minute, and we show you how."],
  ['Will you see my password?', 'No. You sign in on Facebook’s own page and choose which Page Muhurat may post to. You can remove access any time in Facebook settings.'],
  ['What if a post fails?', 'Muhurat tries again two more times. If it still can’t post, the post shows “Needs a look” with the reason, and you can try again with one tap.'],
  ['Can I post only to Facebook, or only to Instagram?', 'Yes. Each post can go to one or both.'],
  ['Do I need to keep my laptop on?', 'No. Muhurat posts from our servers, so your phone and laptop can be off.'],
]

const today = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

/** Sections fade up 8px once, as they come on screen. Nothing moves for people who turn motion off. */
function useReveal(root: React.RefObject<HTMLDivElement>) {
  useEffect(() => {
    const els = root.current?.querySelectorAll('.reveal')
    if (!els) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach((e) => e.classList.add('in')); return }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [root])
}

export default function Home() {
  const [error, setError] = useState('')
  const root = useRef<HTMLDivElement>(null)
  useReveal(root)
  const start = () => { setError(''); signInWithGoogle('/').catch((e: Error) => setError(e.message)) }

  return (
    <div className="home" ref={root}>
      <header className="mast"><div className="wrap">
        <a className="logo" href="/"><Logo size={26} /><span>Muhurat</span></a>
        <span className="mono date">{today.format(new Date())} · IST</span>
        <nav aria-label="Sections"><a href="#index">What you get</a><a href="#app">The app</a><a href="#price">Pricing</a><a href="#faq">Questions</a></nav>
        <button className="btn sm" onClick={start}>Start free</button>
      </div></header>

      <main>
        <section className="hero"><div className="wrap grid">
          <div className="hero-copy">
            <p className="mono label">Instagram and Facebook scheduler · for businesses in India</p>
            <h1>Pick the minute.<br />We post it.</h1>
            <p className="lede">Plan a month of Reels, photos and carousels in one sitting. Muhurat posts each one to Instagram and your Facebook Page at the exact minute you chose, in Indian time, while your phone stays in your pocket.</p>
            <div className="ctas">
              <button className="btn" onClick={start}>Start free with Google</button>
              <a className="link" href="#app">See the app working</a>
            </div>
            <p className="mono small">Free during early access · No card · About five minutes to set up</p>
            {error && <p className="err" role="alert">{error}</p>}
          </div>
          <div className="hero-side"><Timetable /></div>
        </div></section>

        <section className="essay"><div className="wrap grid">
          <p className="mono label col-label">The problem</p>
          <blockquote className="reveal">8 PM is when your customers scroll. It’s also when you’re at dinner.</blockquote>
          <div className="essay-body reveal">
            <p>Most small businesses know their best posting time. Few manage to be there for it, every week, through Diwali orders and wedding season.</p>
            <p>So the Reel goes up at midnight, or the next morning, or not at all. The photos from the shoot sit in the gallery. The festive offer goes out after the festival.</p>
            <p>Muhurat is the part of you that remembers. Plan when you have time. It posts when your customers are looking.</p>
          </div>
        </div></section>

        <section id="index" className="index"><div className="wrap">
          <div className="sec-head grid">
            <p className="mono label col-label">What you get</p>
            <h2>Seven things it does, and nothing you won’t use.</h2>
          </div>
          <ol className="ilist">
            {INDEX.map(([t, d, m], i) => (
              <li key={t} className="reveal">
                <span className="mono n">{String(i + 1).padStart(2, '0')}</span>
                <h3>{t}</h3>
                <p>{d}</p>
                <span className="mono meta">{m}</span>
              </li>
            ))}
          </ol>
        </div></section>

        <section id="app" className="app"><div className="wrap">
          <div className="sec-head grid">
            <p className="mono label col-label">The app</p>
            <h2>The real screens, not a mock-up.</h2>
            <p className="aside">Pick a part of the app. It points at each thing on the screen and says what it does. Laptop screens on a laptop, phone screens on a phone.</p>
          </div>
          <div className="reveal"><Demo /></div>
        </div></section>

        <section className="journey"><div className="wrap">
          <div className="sec-head grid">
            <p className="mono label col-label">One post</p>
            <h2>From draft to posted, in four stops.</h2>
          </div>
          <ol className="stops">
            {JOURNEY.map(([s, w, p]) => (
              <li key={s} className="reveal">
                <span className="mono when">{w}</span>
                <h3>{s}</h3>
                <p>{p}</p>
              </li>
            ))}
          </ol>
        </div></section>

        <section className="india"><div className="wrap grid">
          <p className="mono label col-label">Made here</p>
          <div className="ledger reveal">
            <div><h3>Indian time, always</h3><p>Every time you pick and see is IST. No time zone maths, even if your laptop says otherwise.</p></div>
            <div><h3>Write how your customers talk</h3><p>English, Hindi or Hinglish. Captions and hashtags go out exactly as you typed them.</p></div>
            <div><h3>Pricing in rupees</h3><p>Free in early access. Paid plans, when they come, will be in rupees with GST bills.</p></div>
            <div className="later"><h3>WhatsApp approval <span className="soon">Coming soon</span></h3><p>Get the week’s posts on WhatsApp and approve them there.</p></div>
            <div className="later"><h3>Festival reminders <span className="soon">Coming soon</span></h3><p>Diwali, Holi and wedding season on your calendar, so you plan early.</p></div>
          </div>
        </div></section>

        <section id="price" className="price"><div className="wrap grid">
          <div className="price-big reveal">
            <p className="mono label">Pricing</p>
            <p className="amt">₹0</p>
            <p className="mono small">a month, during early access</p>
          </div>
          <div className="price-body reveal">
            <h2>Everything, free, while we build it with our first businesses.</h2>
            <ul>
              <li>Instagram and a Facebook Page</li>
              <li>Reels, photos and carousels</li>
              <li>The monthly calendar and approvals</li>
              <li>Automatic retries and post history</li>
              <li>A calendar link for your phone</li>
              <li>Trip mode for whole albums</li>
            </ul>
            <p className="note">We’ll tell you well before anything changes.</p>
          </div>
        </div></section>

        <section id="faq" className="faq"><div className="wrap grid">
          <p className="mono label col-label">Questions</p>
          <div className="qa">
            {FAQ.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div></section>

        <section className="close"><div className="wrap grid">
          <h2 className="reveal">Choose the time once.<br />We’ll be there at that minute.</h2>
          <div className="close-cta reveal">
            <button className="btn" onClick={start}>Start free with Google</button>
            <p className="mono small">Sign in, connect your Page, plan your first post.</p>
          </div>
        </div></section>
      </main>

      <footer><div className="wrap">
        <a className="logo" href="/"><Logo size={22} /><span>Muhurat</span></a>
        <span className="tag">Har post, sahi muhurat mein.</span>
        <span className="mono">© {new Date().getFullYear()} · Made in India</span>
      </div></footer>
    </div>
  )
}
