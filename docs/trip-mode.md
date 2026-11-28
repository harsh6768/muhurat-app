# Trip mode

**The problem.** People come back from a trip (or a wedding, an event, a shoot) with hundreds of photos and videos, and
post almost none of them. Posting by hand means picking photos and writing a caption for every post, and remembering to
do it day after day. So it never happens.

**What Trip mode does.** You add every photo and video from the trip in one go. Muhurat:

1. reads the day each photo was taken (from the photo itself, see "Photo dates"),
2. groups them by day: one carousel per day (split into even carousels of up to 10 when a day has more), and one Reel per video,
3. writes a short caption for each post ("Goa with the gang, day 2"), which you can change,
4. spreads the posts out from a start date you pick: daily, every 2 days, or every 3 days, at one time (IST),
5. saves them all as **drafts** in one go. Nothing posts until you approve. **Approve all** on the trip page does the whole trip with one tap.

After that, trip posts are ordinary posts: they show on the calendar, can be edited one by one, go through the
same scheduler, and keep a link back to their trip.

## Screens

| Page | Path | What |
| --- | --- | --- |
| Trips | `/trips` | Past trips with how many posts are posted and waiting, plus "Plan a trip" |
| Plan a trip | `/trips/new` | Name, pick files, start date, time, how often, Instagram/Facebook, then the live plan. **Save N drafts** uploads and saves |
| Trip | `/trips/:id` | The trip's posts in order with their status, and **Approve all N** |

On a laptop the plan is on the left and the settings stay on the right while you scroll. On a phone the settings come
first, then the plan. Trips is the third tab on the phone and the third link in the laptop sidebar.

## Flow

```mermaid
sequenceDiagram
  actor P as Person
  participant App as App (TripNew.tsx)
  participant Plan as shared/tripPlan.ts
  participant API as API
  participant S as Supabase Storage
  participant DB as Postgres

  P->>App: picks 40 photos and 3 videos
  App->>App: read each photo's date (shared/exif.ts), else the file date
  App->>Plan: planTrip(items, name, start, time, every)
  Plan-->>App: planned posts (type, files, caption, time)
  P->>App: edits captions, removes a post, changes "every 2 days"
  App->>Plan: plan again (instantly, nothing is sent yet)
  P->>App: Save 9 drafts
  loop each file not uploaded yet
    App->>API: POST /workspaces/:id/media (the file)
    API->>S: store in bucket "muhurat"
    API-->>App: { url }
  end
  App->>API: POST /workspaces/:id/trips { name, posts[] }
  API->>DB: one transaction: trip + 9 draft posts + "Planned in trip" history lines
  API-->>App: { trip, posts }
  App->>P: Trip page
  P->>App: Approve all 9
  App->>API: POST /trips/:id/approve
  API->>DB: each draft -> approved (same rules as one post)
  API-->>App: { approved: 9, skipped: 0 }
  Note over DB: from here the scheduler posts each one at its time (docs/scheduler.md)
```

## How the plan is made (`shared/tripPlan.ts`)

The plan is a pure function, shared by the app and the tests, so what the person sees is exactly what gets saved.

- **Order**: items are sorted by the time they were taken.
- **Days**: grouped by the IST date taken. 11:30 PM IST is still that day.
- **Carousels**: a day's photos are split into the fewest carousels of up to 10, kept even (12 photos = 6 + 6, not 10 + 2).
  A single photo becomes a photo post.
- **Reels**: each video is its own Reel, after that day's photos.
- **Times**: post 1 goes out on the start date at the chosen time, post 2 one, two or three days later, and so on.
- **Captions**: "*Trip name*, day *N*" (with 🎬 on Reels). The person can change any of them before saving.
- **Ids**: each planned post's id is made from its files, so caption edits stay put when the start date, time or
  frequency changes. Removing files changes the groups, and edits on the changed groups start over.

## Photo dates (`shared/exif.ts`)

Phones write when a photo was taken (EXIF `DateTimeOriginal`) inside the JPEG. The app reads the first 256 KB of each
photo and pulls that date out with a 40-line reader (no library). Phones write local time with no zone, so it is read
as IST. When there is no date (PNG, screenshot, or a photo forwarded on WhatsApp, which strips it), the file's own
date is used instead. Videos always use the file date.

## Limits and checks

| What | Limit | Where |
| --- | --- | --- |
| Files per trip | 300 | `TRIP_MAX_FILES`, app |
| Posts per trip | 60 (about two months of daily posts) | `TRIP_MAX_POSTS`, app and API |
| File types | JPG, PNG up to 8 MB; MP4, MOV up to 100 MB | app (left out with a note) and `mediaService` |
| Each post | the same checks as a single post: types, 2 to 10 photos per carousel, caption length, 30 hashtags | `validateTrip` → `validatePost` |
| Request size | 500 KB of JSON | `backend/http.ts` |

- **Upload fails halfway**: files already uploaded are remembered, so tapping Save again carries on from where it stopped.
- **Saving**: the trip and all its posts are saved in one transaction. If anything fails, nothing is saved.
- **Approve all**: approves drafts and posts waiting for OK, one by one through the normal post rules (each gets its own
  History line). A post whose time has already passed is left as a draft and counted as skipped; the page says how many.
- **Deleting a trip post** leaves the rest of the trip as it is. Deleting a whole workspace deletes its trips.

## Code

| Layer | File |
| --- | --- |
| Plan and photo dates | `shared/tripPlan.ts`, `shared/exif.ts` |
| Pages | `frontend/pages/Trips.tsx`, `TripNew.tsx`, `TripDetail.tsx`; styles under "trip mode" in `frontend/styles.css` |
| Routes | `backend/routes.ts`: `GET/POST /workspaces/:id/trips`, `GET /trips/:id`, `POST /trips/:id/approve` |
| Controller | `backend/controllers/tripController.ts` |
| Rules | `backend/services/tripService.ts` (ownership, create, approve all through `postService.move`) |
| Checks | `backend/validators/tripValidator.ts` |
| SQL | `backend/repositories/tripRepository.ts` |
| Tables | `trips`, and `posts.trip_id` (`backend/schema.sql`) |
| Tests | `backend/tests/tripPlan.test.ts` (plan, photo dates, checks), `backend/tests/trips.test.ts` (database) |

## Later

- AI captions in English or Hinglish from the photos (Claude), instead of "day N".
- A Reel made from a day's best clips, with music.
- Pick the best photos of a day automatically, and leave out blurry and near-duplicate ones.
- Place names from the photo's location (EXIF GPS) in captions.
- Instagram only lets apps post to Business or Creator accounts. Travellers usually have personal accounts, so the
  connect step should explain how to switch to Creator (free, about a minute).
