# Flows

Every path through Muhurat, step by step, with the files that do each step. Diagrams are Mermaid (GitHub draws them).
How the code is laid out: [architecture.md](architecture.md). Trip mode in depth: [trip-mode.md](trip-mode.md).

1. [A visitor becomes a customer](#1-a-visitor-becomes-a-customer)
2. [Continue with Facebook](#2-continue-with-facebook)
3. [Plan, approve and post one post](#3-plan-approve-and-post-one-post)
4. [The scheduler posts on time](#4-the-scheduler-posts-on-time)
5. [Trip mode](#5-trip-mode)
6. [The calendar on your phone](#6-the-calendar-on-your-phone)
7. [Every API call](#7-every-api-call)

## 1. A visitor becomes a customer

```mermaid
flowchart TD
  V[Visitor opens the site] --> H[Homepage<br/>Home.tsx]
  H -->|Start free / Sign in| G[Google sign-in<br/>Supabase Auth, PKCE]
  G --> B{Has a business?}
  B -->|no| S1[Step 1 of 2: name the business<br/>Setup.tsx → POST /workspaces]
  S1 --> S2
  B -->|yes| C{Instagram or Facebook connected,<br/>or chose to skip?}
  C -->|no| S2[Step 2 of 2: checklist +<br/>Continue with Facebook<br/>Connect.tsx]
  C -->|yes| CAL[Calendar]
  S2 -->|connected, flow 2| CAL
  S2 -->|Skip for now| CAL
```

- Signed out, `App.tsx` shows only the homepage. Every "Start free" button signs in with Google and comes back to `/`.
- The public website (its own repo, muhurat-website) links its "Start free" buttons to `/?signin=google`. Signed out, the app then goes straight to Google sign-in instead of showing its own homepage. If sign-in can't start, it drops the query and shows the homepage.
- Signed in, `App.tsx` loads `GET /workspaces`. None yet: Setup. Otherwise the saved business (or the first one).
- "Skip for now" is remembered on the device (`lib/connect.ts`). Settings has "Connect" for later.
- Locally, without Supabase settings, `DEV_USER_EMAIL` stands in for sign-in (the server refuses to start with it set).

## 2. Continue with Facebook

Facebook owns Instagram, so one Facebook sign-in gives Muhurat both the Page and the Instagram account linked to it.

```mermaid
sequenceDiagram
  actor P as Person
  participant App
  participant API
  participant FB as Facebook
  participant DB as Postgres

  P->>App: Continue with Facebook
  App->>App: random state, saved for this tab (sessionStorage)
  App->>API: GET /workspaces/:id/connect?redirect&state
  API-->>App: Facebook login link (with META_CONFIG_ID)
  App->>FB: person signs in, picks Pages, allows posting
  FB-->>App: back to /connect/callback?code&state
  App->>App: state matches this tab? (else stop)
  App->>API: POST /workspaces/:id/connect { code, redirect }
  API->>FB: code → short token → long-lived token
  API->>FB: /me/accounts: Pages + their Instagram accounts
  API-->>App: Pages + an encrypted 30-minute ticket holding the token
  P->>App: picks the business Page
  App->>API: POST /workspaces/:id/connect/page { ticket, pageId }
  API->>API: decrypt ticket, check it is for this business and not expired
  API->>FB: the Page's own token
  API->>DB: save Page + Instagram, tokens encrypted (AES-256-GCM)
  API-->>App: done → Calendar
```

- The person's Facebook token never reaches the browser in readable form: only inside the encrypted ticket.
- The Page token from a long-lived user token does not expire, so posting keeps working.
- Files: `frontend/lib/connect.ts`, `pages/Connect.tsx`, `pages/ConnectCallback.tsx`, `backend/services/connectService.ts`, `backend/crypto.ts`.
- Until Meta app review and business verification pass, only people with a role on the Meta app can do this ([setup.md](setup.md)).

## 3. Plan, approve and post one post

```mermaid
stateDiagram-v2
  [*] --> draft: New post (Save draft)
  draft --> waiting: Send for OK
  draft --> approved: Approve
  waiting --> approved: Approve
  waiting --> draft: Back to draft
  approved --> draft: Back to draft, or any edit
  approved --> posting: its time comes (worker claims it)
  posting --> posted: Instagram (+ Facebook) done
  posting --> approved: try failed, tries left (2 min, then 10 min)
  posting --> failed: 3rd try failed, or stuck 15 min
  failed --> approved: Try again
  posted --> [*]
```

1. **New post** (`PostForm.tsx`): type, files (each uploaded at once to `POST /workspaces/:id/media` → Supabase Storage,
   public URL back), caption (counts against 2,200 characters and 30 hashtags), IST date and time, Instagram and/or
   Facebook, live preview. **Save draft** or **Approve and schedule**.
2. **Checks** (`postValidator.ts`): the same limits again on the server, so a post never fails later for something we could catch now.
3. **Moves** (`postService.ts` `MOVES`): each button is one allowed move. The database update only happens if the post
   is still in an allowed state (`setStatus ... where status in (...)`), so two people clicking at once can't break it.
4. **Approve** is refused when the time has already passed.
5. **Edit** puts the post back to draft, so what gets approved is exactly what posts.
6. Every step is written to `post_events` and shown as History on the post page.

## 4. The scheduler posts on time

```mermaid
sequenceDiagram
  participant W as Worker (every minute)
  participant DB as Postgres
  participant IG as Instagram
  participant FB as Facebook Page

  W->>DB: heartbeat
  W->>DB: "posting" for 15+ min → failed (Instagram may already have it)
  W->>DB: claim up to 5 due approved posts (FOR UPDATE SKIP LOCKED) → posting
  loop each claimed post
    W->>IG: create media container(s), wait until ready, publish
    alt Instagram worked
      W->>FB: photo / photos + feed post / video
      W->>DB: posted, ids saved, History lines
    else Instagram failed
      W->>DB: try n failed → back to approved with next_try_at, or failed after 3
    end
  end
```

- Claiming and sending are separate, so two workers (or a restart) never post the same post twice.
- Once Instagram has a post it is never sent again. A Facebook failure after that becomes a note on the post.
- Details, deploy and alerting: [scheduler.md](scheduler.md).

## 5. Trip mode

A whole trip's photos and videos → one post per day (carousel) plus a Reel per video → drafts spread over the coming
days → Approve all. Full flow, rules and limits: [trip-mode.md](trip-mode.md).

```mermaid
flowchart LR
  F[Pick all files] --> D[Read photo dates<br/>shared/exif.ts]
  D --> P[Plan<br/>shared/tripPlan.ts]
  P --> E[Edit captions,<br/>remove posts,<br/>change schedule]
  E --> P
  E --> U[Upload files<br/>resumes on retry]
  U --> T[POST /trips<br/>one transaction,<br/>all drafts]
  T --> A[Approve all]
  A --> SCH[Scheduler, flow 4]
```

## 6. The calendar on your phone

Settings shows a private link: `/api/calendar/<feed token>.ics`. Added to Google Calendar, iPhone or Outlook, it lists
every post that isn't a draft (last 60 days and all future ones), with its time in IST. The calendar app refreshes it on its
own schedule (Google: every few hours). Anyone with the link can see the plan, so it is treated like a password.
Files: `calendarController.ts`, `calendarService.ts`.

## 7. Every API call

How one request travels through the layers (the same for every route):

```mermaid
flowchart LR
  R[Request /api/...] --> RT[routes.ts<br/>match method + path]
  RT --> C[controller<br/>requireUser, read JSON]
  C --> V[validator<br/>check input]
  V --> S[service<br/>ownership + rules]
  S --> RP[repository<br/>SQL only]
  RP --> DB[(Postgres)]
  S --> X[meta/graph.ts<br/>Facebook / Instagram]
  C --> J[JSON response<br/>or AppError → status + message]
```

- `api.ts` turns an `AppError` into its status and plain-English message, and anything else into a 500 with a
  generic message (the details go to the server log only).
- Every service checks the business belongs to the signed-in person (`workspaceService.owned`) before anything else.
- The table of routes is in [architecture.md](architecture.md#api).
