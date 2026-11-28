// The homepage signed-out visitors see: what Muhurat does, shown with the real app. Every "Start free" signs in with Google.
// Only built features are promised; WhatsApp approval and festival reminders are marked "Coming soon".
import { useState } from 'react'
import Logo from '../components/Logo'
import { signInWithGoogle } from '../lib/auth'
import '../home.css'

const WEEK = [
  { d: 'Mon', note: '10 min', title: 'Plan', text: 'Upload the Reel, write the caption, pick Sunday 8 PM. It sits in your calendar as a draft.' },
  { d: 'Thu', note: '1 tap', title: 'Approve', text: 'Look at the preview once more. Tap Approve. Changed your mind? Move it back to draft.' },
  { d: 'Sun', note: '8:00 PM', title: 'It goes live', text: 'Muhurat posts it to Instagram and Facebook at 8:00 PM sharp, while you are at dinner.', live: true },
  { d: 'Mon', note: 'later', title: 'Check it', text: 'Open the post to see exactly when it went out, and where.' },
]

const FEATURES = [
  { title: 'See the whole month at once.', text: 'Every post on one calendar, coloured by where it is: draft, waiting for approval, scheduled, posted, or needs a look.',
    points: ['Spot empty weeks before they happen', 'Click any day to plan a post for it'], img: 'laptop-calendar.jpg', alt: 'Muhurat calendar with posts on different days', phone: false, kinds: false },
  { title: 'Make it once. Post to both.', text: 'Reel, photo or carousel. One caption, one time, and it goes to Instagram and your Facebook Page together.',
    points: ['See the post as it will look before you schedule it', "Muhurat checks Instagram's rules for you: 2,200 characters, 30 hashtags, up to 10 photos"], img: 'phone-new.jpg', alt: 'New post screen on a phone', phone: true, kinds: true },
  { title: 'On time, and never twice.', text: 'If Instagram has a bad minute, Muhurat tries again, up to three times. Each post goes out once, even if something restarts.',
    points: ['Every step is written down on the post, so you know what happened', 'If it still fails, you see why in plain words and can try again with one tap'], img: 'laptop-detail.jpg', alt: 'Post detail with its history', phone: false, kinds: false },
  { title: "Your posting plan, in your phone's calendar.", text: 'Add one link to Google Calendar or your iPhone, and every scheduled post shows up next to your meetings. It updates by itself.',
    points: ['Works with Google Calendar, iPhone and Outlook', 'Share it with whoever handles your Instagram'], img: 'phone-calendar.jpg', alt: 'Muhurat calendar on a phone', phone: true, kinds: false },
  { title: 'Back from a trip? Post all of it.', text: 'Add every photo and video from the trip at once. Muhurat groups them by the day they were taken, makes a carousel for each day and a Reel for each video, and spreads them over the coming days.',
    points: ['Change any caption, or drop a post, before you save', 'Everything is saved as drafts. Approve the whole trip with one tap'], img: 'laptop-trip.jpg', alt: 'Trip mode: a trip split into daily posts', phone: false, kinds: false },
]

const FAQ = [
  ['Does my Instagram need to be a Business account?', "Yes. It must be a Business or Creator account and linked to your Facebook Page. That's Instagram's rule for any app that posts for you. Switching is free and takes a minute, and we show you how."],
  ['Will you see my password?', 'No. You sign in on Facebook’s own page and choose which Page Muhurat may post to. You can remove access any time in Facebook settings.'],
  ['What if a post fails?', 'Muhurat tries again two more times. If it still can’t post, the post shows “Needs a look” with the reason, and you can try again with one tap.'],
  ['Can I post only to Facebook, or only to Instagram?', 'Yes. Each post can go to one or both.'],
  ['Do I need to keep my laptop on?', 'No. Muhurat posts from our servers, so your phone and laptop can be off.'],
]

const G = <span className="g"><svg width="12" height="12" viewBox="0 0 48 48" aria-hidden><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.8 6C12.3 13.6 17.6 9.5 24 9.5z" /><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4 7.1-10 7.1-17.5z" /><path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.3.8-4.7l-7.8-6C1 16.5 0 20.1 0 24s1 7.5 2.6 10.7l7.8-6z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.4 0-11.7-4.1-13.6-9.8l-7.8 6C6.6 42.6 14.6 48 24 48z" /></svg></span>

export default function Home() {
  const [error, setError] = useState('')
  const start = () => { setError(''); signInWithGoogle('/').catch((e: Error) => setError(e.message)) }
  const Start = ({ label = 'Start free with Google' }: { label?: string }) => <button className="hbtn pri big" onClick={start}>{G}{label}</button>

  return (
    <div className="home">
      <nav><div className="wrap">
        <a className="logo" href="/"><Logo size={28} />Muhurat</a>
        <div className="links"><a href="#features">Features</a><a href="#how">How it works</a><a href="#price">Pricing</a><a href="#faq">FAQ</a></div>
        <div className="right"><button className="signin" onClick={start}>Sign in</button><button className="hbtn pri" onClick={start}>Start free</button></div>
      </div></nav>

      <header className="hero"><div className="wrap">
        <div>
          <span className="eyebrow">Instagram + Facebook scheduler</span>
          <h1>Har post,<br /><em>sahi muhurat</em> mein.</h1>
          <p className="lead">Plan your Reels and photos for the month. Muhurat posts them to Instagram and your Facebook Page at the exact time you picked, in Indian time. You don't need to be online.</p>
          <div className="ctas">
            <Start />
            <span className="note">Free during early access.<br />No card needed.</span>
          </div>
          {error && <p className="err" role="alert">{error}</p>}
        </div>
        <div className="stage">
          <div className="tag"><b>Planned on</b>Mon, 23 Nov. Approved Thu.</div>
          <div className="phone"><div className="screen">
            <video src="/home/reel.mp4" poster="/home/reel-poster.jpg" autoPlay muted loop playsInline preload="metadata" />
            <div className="igbar"><i />padharoji</div>
          </div></div>
          <div className="ticket">
            <small>Posted on time</small>
            <div className="time">8:00<span>PM IST</span></div>
            <small>Sunday, 29 November</small>
            <ul><li>Instagram Reel <b>✓</b></li><li>Facebook Page <b>✓</b></li></ul>
          </div>
        </div>
      </div></header>

      <section id="how"><div className="wrap">
        <div className="wk">
          <div className="kicker">How it works</div>
          <h2>A normal week, with Muhurat.</h2>
          <div className="wdays">
            {WEEK.map((w, i) => (
              <div key={i} className={w.live ? 'wkday live' : 'wkday'}>
                <div className="d">{w.d}<small>{w.note}</small></div>
                <div><h3>{w.title}</h3><p>{w.text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div></section>

      <section id="features" style={{ paddingTop: 20 }}><div className="wrap">
        <div className="kicker">What you get</div>
        <h2>Everything for posting on time. Nothing you won't use.</h2>
        {FEATURES.map((f, i) => (
          <div key={f.title} className={i % 2 ? 'feat flip' : 'feat'} style={i === 0 ? { marginTop: 20 } : undefined}>
            <div className="text">
              <div className="fnum">0{i + 1}</div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
              <ul>{f.points.map((p) => <li key={p}>{p}</li>)}</ul>
              {f.kinds && <div className="mini"><span className="kind">Reel</span><span className="kind">Photo</span><span className="kind">Carousel</span></div>}
            </div>
            <div className={f.phone ? 'shot tall' : 'shot'}><img className={f.phone ? 'ph' : 'lap'} src={`/home/${f.img}`} alt={f.alt} loading="lazy" /></div>
          </div>
        ))}
      </div></section>

      <section style={{ paddingTop: 20 }}><div className="wrap">
        <div className="kicker">Made here</div>
        <h2>Built for businesses in India.</h2>
        <div className="india">
          <div className="card"><div className="glyph">IST</div><h3>Indian time, always</h3><p>Every time you pick and see is in IST. No time zone maths, even if your laptop says otherwise.</p></div>
          <div className="card"><div className="glyph" lang="hi">हिं</div><h3>Write how your customers talk</h3><p>English, Hindi or Hinglish captions and hashtags. Muhurat posts them exactly as you typed them.</p></div>
          <div className="card"><div className="glyph">₹</div><h3>Fair pricing in rupees</h3><p>Free while we are in early access. When paid plans come, they will be in rupees, with GST bills.</p></div>
        </div>
        <div className="india india2" style={{ marginTop: 14 }}>
          <div className="card dash"><h3>WhatsApp approval <span className="soon">Coming soon</span></h3><p>Get the week's posts on WhatsApp and approve them from there.</p></div>
          <div className="card dash"><h3>Festival reminders <span className="soon">Coming soon</span></h3><p>See Diwali, Holi and wedding season on your calendar, so you plan early.</p></div>
        </div>
      </div></section>

      <section><div className="wrap">
        <div className="kicker">Getting started</div>
        <h2>Ready in about five minutes.</h2>
        <div className="steps">
          <div className="step"><div><h3>Sign in with Google</h3><p>No new password to remember.</p></div></div>
          <div className="step"><div><h3>Connect with Facebook</h3><p>Pick your business Page. Your Instagram comes with it, if it is a Business or Creator account linked to that Page.</p></div></div>
          <div className="step"><div><h3>Plan your first post</h3><p>Upload, write, pick a time. Done.</p></div></div>
        </div>
      </div></section>

      <section id="price" style={{ paddingTop: 20 }}><div className="wrap">
        <div className="price">
          <div>
            <div className="kicker">Pricing</div>
            <div className="amt">₹0<small>during early access</small></div>
            <p className="sub" style={{ marginTop: 16 }}>We are still building with our first businesses. Use everything free for now. We will tell you well before anything changes.</p>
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

      <section id="faq" style={{ paddingTop: 20 }}><div className="wrap faqgrid">
        <div><div className="kicker">Questions</div><h2>Good to know.</h2></div>
        <div className="faq">
          {FAQ.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </div></section>

      <div className="end"><div className="wrap">
        <h2>Pick the time once. We'll be there.</h2>
        <Start />
      </div></div>

      <footer><div className="wrap">
        <span>© {new Date().getFullYear()} Muhurat. Made in India.</span>
      </div></footer>
    </div>
  )
}
