# Roadmap

Plan: "Social auto-posting as a product" (Claude Doc in the Padharoji project). MVP target: 6 to 8 weeks.

## Built (first round)

- Google sign-in, one business per owner, business switcher
- Calendar: month grid on laptop, week strip and list on phone, status colours
- New and edit post: photo, carousel or Reel upload, caption with Instagram's limits, IST date and time, Instagram/Facebook choice, live preview
- Post page: media, caption, details, history, approve / back to draft / try again / delete
- Scheduler with claim-before-send, 3 tries, stuck-post safety, heartbeat
- Private calendar feed (.ics) for Google, Apple and Outlook calendars
- Onboarding: name the business, then Continue with Facebook (pick a Page, its Instagram comes with it); skip and connect later in Settings
- Trip mode: add a whole trip's photos and videos, get one post per day (carousel) and a Reel per video, spread over the coming days as drafts, Approve all ([trip-mode.md](trip-mode.md))
- Homepage for signed-out visitors
- Accounts can also be connected with an existing token (`npm run add-channel`)

## Next

1. Deploy: API and worker on the EC2 server, Netlify for the app, Padharoji's own posts moved over from padharoji-social
2. Meta business verification and app review, so anyone (not only app testers) can Continue with Facebook
3. Pages Meta review needs: privacy policy, data deletion, terms; a Disconnect button in Settings ([onboarding.md](onboarding.md) Part B)
4. Email when a post fails
5. WhatsApp approval (needs a WhatsApp Business number)
6. Templates and festival packs, Hindi captions
7. Plans and payments (Razorpay, UPI autopay)

## Not now

Stats, teams, Google Calendar sign-in (the .ics feed covers it), X or LinkedIn, music on Reels. AI captions come first in Trip mode (see trip-mode.md, Later).

## Homepage

Live for signed-out visitors (frontend/pages/Home.tsx). Only built features are promised. When WhatsApp approval or festival reminders ship, drop their "Coming soon" label. Swap the ₹0 early-access block when real plans exist.

The top of the page is a live demo of the real app, so visitors see exactly what they get before signing in:

- Five tabs: Calendar, New post, Approve and history, Trip mode, Accounts and calendar link.
- Each tab plays its screen and points at each part in turn: the screen dims, a box moves to the part, a tap shows on it, and a label says what it does. The list beside it names every part, and tapping one jumps there.
- Laptop screens on wide screens, phone screens on phones (under 700 px). After the last part of a tab it moves to the next tab.
- It only plays while it is on screen, has a Pause button, and stays still for people who turn off motion.

Look and motion follow the Padharoji homepage (home.css has the full note at the top). The idea is a muhurat clock: a night-aubergine hero with a clock dial whose marigold hand sweeps to 8 PM. Marigold is kept for that moment and the main buttons. Fraunces for headings, Plus Jakarta Sans for body text. Motion: the hero rises in, sections fade up as they come on screen (.reveal), the dial, phone and floating cards drift at different speeds (parallax, data-speed), the "Three steps" line draws itself as you scroll, and a ribbon of business types scrolls by. All of it is off for people who turn off motion.

Order: hero (badge, headline, two buttons, three ticks, phone playing a real Reel with "Scheduled" and "Posted on time" cards), Sound familiar? (three real situations), the live app demo, features, three steps, what happens to one post, built for India, pricing, FAQ, closing call. Copy is written the Padharoji way: real situations in the customer's words, plain sentences, no invented customers or numbers.

Below it: what happens to one post (Draft, Waiting for OK, Approved, Posted), retries and Instagram's rules, built for India, getting started, ₹0 pricing, FAQ.

Screens and pointer boxes: frontend/lib/homeDemo.ts lists each screen in public/home/ (demo-*.jpg laptop 1600x1000, demo-ph-*.jpg phone 520x1125) with the boxes to point at, as % of the screen. They come from the app running locally with the sample business "Rangrez Studio"; the boxes are measured with Playwright (element box divided by the window size). When a screen changes, retake it and its boxes together. frontend/tests/home.test.tsx checks every screen file exists and every box stays inside its screen.
