/// <reference types="vitest" />
import { existsSync, readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// In `npm run dev`, answer /api/* with the same code the server runs (needs DATABASE_URL in .env.local).
const devApi = (): Plugin => ({
  name: 'dev-api',
  configureServer(server) {
    server.middlewares.use('/api', async (req, res) => {
      const chunks: Buffer[] = []
      for await (const c of req) chunks.push(c as Buffer)
      const { default: api } = await server.ssrLoadModule('/backend/api.ts')
      const r: Response = await api(new Request(`http://${req.headers.host}/api${req.url}`, { method: req.method, headers: req.headers as HeadersInit, body: req.method === 'GET' ? undefined : Buffer.concat(chunks) }))
      res.writeHead(r.status, Object.fromEntries(r.headers)).end(Buffer.from(await r.arrayBuffer()))
    })
  },
})

export default defineConfig(() => {
  // .env.local wins over your shell, so the dev API and tests use the same settings.
  if (existsSync('.env.local')) for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/)
    if (m) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2')
  }
  return {
    plugins: [react(), devApi()],
    // Database tests share one database, so run files one after another.
    test: { fileParallelism: false },
  }
})
