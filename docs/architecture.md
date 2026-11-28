# Architecture

Step-by-step flows (sign-up, Facebook connect, a post's life, the scheduler, Trip mode, calendar feed): [flows.md](flows.md).

## The pieces

```mermaid
flowchart LR
  subgraph Browser
    APP[React app<br/>homepage + app]
  end
  subgraph Server[EC2 server]
    API[API<br/>backend/server.ts]
    WK[Worker<br/>backend/worker.ts, every minute]
  end
  APP -->|/api, Google token| API
  APP -->|sign in| AUTH[Supabase Auth<br/>Google]
  API --> DB[(Postgres<br/>Supabase)]
  API -->|uploads| ST[Supabase Storage<br/>public bucket muhurat]
  API -->|connect| META[Facebook / Instagram<br/>Graph API v21]
  WK --> DB
  WK -->|post| META
  META -->|fetches media by URL| ST
  CAL[Phone calendar] -->|.ics feed| API
```

## Code layout

```
frontend/   React app (Vite). Pages: Home (homepage for signed-out visitors; Start free = Google sign-in; styles in home.css, scoped under .home; media in public/home/), Setup (step 1), Connect + ConnectCallback (step 2), Calendar, PostForm (new + edit), PostDetail, Trips + TripNew + TripDetail (Trip mode), Settings
backend/    API and worker, in layers:
  routes.ts          method + path -> controller
  controllers/       HTTP only: read the request, call a service, write the response
  services/          the rules (who can see what, which status changes are allowed, posting and retries)
  validators/        checks on what the app sends
  repositories/      the only place with SQL
  meta/graph.ts      Instagram and Facebook Graph API calls
  worker.ts          runs the scheduler every minute
shared/     types, IST time helpers, Trip mode's planner (tripPlan.ts) and photo-date reader (exif.ts), used by both sides
```

Times are stored in UTC and always shown and picked in IST (`shared/time.ts`).

## Data (`backend/schema.sql`)

- **workspaces**: a business. One owner for now. `feed_token` is the secret in its calendar link.
- **channels**: its Instagram account and Facebook Page, with encrypted tokens (`backend/crypto.ts`, AES-256-GCM).
- **posts**: type (photo, carousel, Reel), caption, media URLs, time, where it goes, status, tries, and the Instagram/Facebook ids once live.
- **trips**: a set of posts made together by Trip mode. `posts.trip_id` links each post to its trip (cleared if the trip is deleted).
- **post_events**: the History panel (Created, Approved, Live on Instagram, Try 1 failed...).
- **worker_heartbeat**: when the scheduler last ran.

## Post statuses

```
draft --send--> waiting --approve--> approved --(time comes)--> posting --> posted
  \_______________approve___________/   ^                          |
                                        |                          v (3rd failed try)
                                      retry <------------------- failed
```

- Editing a post that isn't live puts it back to **draft**, so it is approved again as it now is.
- A post whose time has passed can't be approved; pick a new time first.
- Live posts can't be edited. Deleting one only removes it from Muhurat.

## API

All under `/api`, signed in with a Supabase Google token (`Authorization: Bearer ...`), except the calendar feed.

| Method | Path | What |
| --- | --- | --- |
| GET / POST | `/workspaces` | My businesses / create one `{ name }` |
| GET | `/workspaces/:id` | One business with its connected accounts |
| POST | `/workspaces/:id/media` | Upload a photo or video (body = the file) -> `{ url }` |
| GET | `/workspaces/:id/connect?redirect=&state=` | Facebook login link |
| POST | `/workspaces/:id/connect` | `{ code, redirect }` from Facebook -> the person's Pages and a 30-minute encrypted ticket |
| POST | `/workspaces/:id/connect/page` | `{ ticket, pageId }` -> saves that Page and its Instagram |
| GET | `/workspaces/:id/posts?month=2026-12` | Posts in a month, plus a week either side |
| POST | `/workspaces/:id/posts` | New post (starts as draft) |
| GET / PUT / DELETE | `/posts/:id` | A post with its history / edit / delete |
| POST | `/posts/:id/send`, `/approve`, `/unapprove`, `/retry` | Status changes |
| GET / POST | `/workspaces/:id/trips` | Trips with post counts / new trip `{ name, posts[] }`, saved as drafts in one transaction |
| GET | `/trips/:id` | A trip and its posts |
| POST | `/trips/:id/approve` | Approve every draft in the trip -> `{ approved, skipped }` |
| GET | `/calendar/:feedToken.ics` | Private calendar feed (no sign-in) |
| GET | `/health` | Up, database reachable, when the worker last ran |
