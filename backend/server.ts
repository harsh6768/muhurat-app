// Runs the API as a plain Node server: `npm run build:api`, then `node dist-api/server.mjs`.
// The same api.ts that `npm run dev` uses; this only turns Node's request into a web Request and back.
import { createServer, type IncomingMessage } from 'node:http'
import api, { routeName } from './api'

if (process.env.DEV_USER_EMAIL) throw new Error('DEV_USER_EMAIL is for local development only. Remove it from the server.')

async function toRequest(req: IncomingMessage): Promise<Request> {
  const chunks: Buffer[] = []
  for await (const c of req) chunks.push(c as Buffer)
  const headers = new Headers()
  for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v)
  const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks)
  return new Request(`http://${req.headers.host ?? 'localhost'}${req.url}`, { method: req.method, headers, body })
}

export const server = createServer(async (req, res) => {
  const started = Date.now()
  let status = 500
  try {
    const r = await api(await toRequest(req))
    status = r.status
    res.writeHead(r.status, Object.fromEntries(r.headers))
    res.end(Buffer.from(await r.arrayBuffer()))
  } catch (e) {
    console.error(e)
    res.writeHead(500, { 'content-type': 'application/json' }).end('{"error":"Something went wrong. Please try again."}')
  }
  // One line per call in the server log: method, route pattern (no tokens or ids), status, time.
  console.log(`${routeName(req.method ?? 'GET', new URL(req.url ?? '/', 'http://x').pathname)} ${status} ${Date.now() - started}ms`)
})

if (process.env.PORT) server.listen(Number(process.env.PORT), '127.0.0.1', () => console.log(`API on 127.0.0.1:${process.env.PORT}`))
