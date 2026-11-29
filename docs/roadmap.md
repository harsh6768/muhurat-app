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

Live for signed-out visitors (frontend/pages/Home.tsx). Only built features are promised. When WhatsApp approval or festival reminders ship, drop their "Coming soon" label. Swap the ₹0 early-access block when real plans exist. Screenshots in public/home/ come from the app; retake them when screens change.
