# Setup

## Run it locally

1. `npm ci`
2. Copy `.env.example` to `.env.local` and fill it in. For a quick local try you only need:
   - `DATABASE_URL`: any Postgres 15+ (a local one, or the Supabase session pooler on port 5432).
   - `DEV_USER_EMAIL`: any email. You are signed in as that person without Google. **Never set this on a server**: the API refuses to start if it is set.
   - `TOKEN_KEY`: `openssl rand -hex 32`
3. Create the tables: `psql "$DATABASE_URL" -f backend/schema.sql` (safe to run again).
4. `npm run dev`, then open http://localhost:5173. The API runs inside the same dev server under `/api`.
5. To try posting for real, connect an account (see "Connect Instagram and Facebook") and run `npm run worker` in a second terminal.

## Settings (.env.local or the server's env file)

| Name | What it is |
| --- | --- |
| `DATABASE_URL` | Postgres connection |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Google sign-in through Supabase Auth. Without them the app expects `DEV_USER_EMAIL` |
| `SUPABASE_SERVICE_KEY` | Legacy service_role key (eyJ...), for uploads to the public Storage bucket `muhurat` |
| `TOKEN_KEY` | 64 hex characters; encrypts Instagram/Facebook tokens in the database |
| `META_APP_ID`, `META_APP_SECRET`, `META_CONFIG_ID` | "Continue with Facebook", see below |
| `APP_URL` | Servers only: the app's public address, e.g. `https://muhurat.app` |
| `DEV_USER_EMAIL` | Local only, see above |

## How a new business signs up

The full guide (customer steps, what we do per customer, Meta review, support answers) is [onboarding.md](onboarding.md). In short:

1. On the homepage, tap Start free (or Sign in) and sign in with Google.
2. Step 1 of 2: name the business.
3. Step 2 of 2: a short "before you start" check (Instagram is a Business or Creator account, linked to a Facebook Page,
   and you are an admin of that Page), then **Continue with Facebook**. Facebook sends them back to `/connect/callback`,
   they pick their Page, and the Page and its Instagram account are saved. They can skip this and connect later in Settings.
4. The calendar opens.

## Set up "Continue with Facebook" (one time, in the Meta app)

In developers.facebook.com, in the app (Padharoji Social for now, or a new "Muhurat" app):

1. **Add product → Facebook Login for Business.**
2. **Facebook Login for Business → Configurations → Create configuration**: login variation "General", token type
   "User access token", permissions `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`,
   `instagram_content_publish`, `business_management`. Copy its **Configuration ID** into `META_CONFIG_ID`.
3. **Facebook Login for Business → Settings → Valid OAuth Redirect URIs**: add `http://localhost:5173/connect/callback`
   and `https://<your app address>/connect/callback`.
4. **App settings → Basic**: copy the App ID and App secret into `META_APP_ID` and `META_APP_SECRET`.
5. Until the app passes **App Review** (Advanced Access for those permissions) and **business verification**, only people
   with a role on the app (App roles → Roles: admins, developers, testers) can connect. Add early customers there.

## Connect accounts with a token you already have

For Padharoji's own account (its never-expiring system-user token from padharoji-social), or for support:

```
WORKSPACE_ID=<from the URL or the workspaces table> IG_USER_ID=... FB_PAGE_ID=... META_TOKEN=... npm run add-channel
```

It reads the Instagram @handle and the Page's own token from Meta, encrypts both tokens and saves them.

## Checks (run on every change, and on every pull request)

- `npm run lint`
- `npm run typecheck`
- `npm test`. The database tests run when `DATABASE_URL` points at a database with the schema loaded; they create their own rows. Use a test database, not production.
- Look at every changed screen on a phone (390 px wide) and a laptop (1440 px wide).
