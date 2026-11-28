# The scheduler

`backend/worker.ts` runs `runOnce()` (`backend/services/schedulerService.ts`) every minute. Each round:

1. Writes a heartbeat (`worker_heartbeat`).
2. Marks posts stuck in "posting" for 15+ minutes as **failed**, not retried: Instagram may already have them.
3. Claims up to 5 due, approved posts with `FOR UPDATE SKIP LOCKED` and sets them to "posting", so two workers can never send the same post.
4. Posts each one: Instagram first, then the Facebook Page.

## Retries

- Instagram fails: try again 2 minutes later, then 10 minutes later. The 3rd failure marks the post **failed** with Meta's message.
- Once Instagram has the post it is never retried. A Facebook failure after that is saved as a note on the post.
- A post going to Facebook only retries like Instagram.
- "Try again" on a failed post starts over with 3 tries.

## Running it on the server

Same EC2 box as the API. Build once, then run as a service:

```
npm ci && npm run build:worker            # writes dist-api/worker.mjs
sudo cp deploy/muhurat-worker.service /etc/systemd/system/
sudo systemctl enable --now muhurat-worker
journalctl -u muhurat-worker -f           # logs
```

The env file (`/etc/muhurat.env`) needs `DATABASE_URL` and `TOKEN_KEY`.

## Knowing it's alive

`GET /api/health` returns `workerLastRun`. Alert when it is more than 5 minutes old (Grafana, or any uptime checker that can read JSON).
