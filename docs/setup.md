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
| `DEV_USER_EMAIL` | Local only, see above |

## Connect Instagram and Facebook

"Connect with Facebook" needs Meta app review, so for now accounts are connected with a token you already have
(for Padharoji: the system-user token from padharoji-social):

```
WORKSPACE_ID=<from the URL or the workspaces table> IG_USER_ID=... FB_PAGE_ID=... META_TOKEN=... npm run add-channel
```

It reads the Instagram @handle and the Page's own token from Meta, encrypts both tokens and saves them.

## Checks (run on every change, and on every pull request)

- `npm run lint`
- `npm run typecheck`
- `npm test`. The database tests run when `DATABASE_URL` points at a database with the schema loaded; they create their own rows. Use a test database, not production.
- Look at every changed screen on a phone (390 px wide) and a laptop (1440 px wide).
