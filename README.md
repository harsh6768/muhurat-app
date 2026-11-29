# Muhurat

Plan Instagram and Facebook posts on a calendar, approve them, and they post on time.
Built first for Indian small businesses (starting with wedding vendors). Padharoji is the first customer.

| Topic | Page |
| --- | --- |
| Getting started guide for customers, with screenshots | [docs/getting-started.md](docs/getting-started.md) |
| Onboarding a new customer: their steps, ours, and Meta review | [docs/onboarding.md](docs/onboarding.md) |
| Run it on your computer, tests, settings | [docs/setup.md](docs/setup.md) |
| How the code is organised, data and post statuses | [docs/architecture.md](docs/architecture.md) |
| Every flow step by step, with diagrams | [docs/flows.md](docs/flows.md) |
| Trip mode: a whole trip's photos, posted day by day | [docs/trip-mode.md](docs/trip-mode.md) |
| The scheduler: how posts go out on time, retries, deploying it | [docs/scheduler.md](docs/scheduler.md) |
| What's built and what comes next | [docs/roadmap.md](docs/roadmap.md) |

Quick start: `npm ci`, copy `.env.example` to `.env.local` and fill it in, load `backend/schema.sql`, then `npm run dev`.
