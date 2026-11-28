-- Muhurat database. Safe to run again: psql "$DATABASE_URL" -f backend/schema.sql

-- A business (brand) that posts. shortcut: one owner per workspace, add a members table when teams arrive.
create table if not exists workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id text not null,
  owner_name text not null default '',
  feed_token text not null unique,          -- secret part of the private calendar (.ics) link
  created_at timestamptz not null default now()
);
create index if not exists workspaces_owner on workspaces (owner_id);

-- A connected Instagram account or Facebook Page. The token is encrypted (backend/crypto.ts).
create table if not exists channels (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  kind text not null check (kind in ('instagram', 'facebook')),
  external_id text not null,                -- Instagram user id or Facebook Page id
  name text not null,                       -- @handle or Page name, for showing
  token_enc text not null,
  created_at timestamptz not null default now(),
  unique (workspace_id, kind)
);

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  type text not null check (type in ('image', 'carousel', 'reel')),
  caption text not null default '',
  media jsonb not null default '[]',        -- public URLs, in order
  post_at timestamptz not null,
  to_instagram boolean not null default true,
  to_facebook boolean not null default true,
  status text not null default 'draft' check (status in ('draft', 'waiting', 'approved', 'posting', 'posted', 'failed')),
  attempts int not null default 0,
  next_try_at timestamptz,                  -- after a failed try, when to try again
  posting_since timestamptz,                -- when the worker claimed it
  instagram_id text,
  facebook_id text,
  error text,
  created_at timestamptz not null default now()
);
-- Trip mode: a set of posts made in one go from a trip's photos and videos (docs/trip-mode.md).
create table if not exists trips (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);
create index if not exists trips_workspace on trips (workspace_id, created_at desc);
alter table posts add column if not exists trip_id uuid references trips on delete set null;
create index if not exists posts_trip on posts (trip_id) where trip_id is not null;

create index if not exists posts_calendar on posts (workspace_id, post_at);
create index if not exists posts_due on posts (post_at) where status = 'approved';

-- What happened to a post, for its History panel.
create table if not exists post_events (
  id bigserial primary key,
  post_id uuid not null references posts on delete cascade,
  at timestamptz not null default now(),
  what text not null,
  by_name text
);
create index if not exists post_events_post on post_events (post_id, at);

-- The worker writes here every minute; monitoring alerts when it goes quiet (docs/scheduler.md).
create table if not exists worker_heartbeat (id int primary key default 1 check (id = 1), at timestamptz not null);
