import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'
import dotenv from 'dotenv'
import * as Sentry from '@sentry/node'
import githubRouter from './github.js'
import chatRouter from './chat.js'

dotenv.config()

if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV || 'development',
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  })
}

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const app = express()
// Prefer PORT, but when several worktrees run at once the first one to start wins:
// the next one takes the next free port and records it for Vite's /api proxy.
const BASE_PORT = Number.parseInt(process.env.PORT || "3001", 10) || 3001
const PORT_TRIES = Number.parseInt(process.env.PORT_TRIES || "20", 10) || 20
app.set("trust proxy", 1)

const distPath = path.join(__dirname, '..', 'dist')
const rootPath = path.join(__dirname, '..')

app.use(express.json({ limit: "16kb" }))
app.use('/api/github', githubRouter)
app.use('/api/chat', chatRouter)

if (fs.existsSync(distPath)) {
  app.use(express.static(distPath))
} else {
  app.use(express.static(rootPath))
}

app.get('*', (req, res) => {
  const indexInDist = path.join(distPath, 'index.html')
  const indexInRoot = path.join(rootPath, 'index.html')
  if (fs.existsSync(indexInDist)) return res.sendFile(indexInDist)
  return res.sendFile(indexInRoot)
})

if (process.env.SENTRY_DSN) {
  Sentry.setupExpressErrorHandler(app)
}

// The chosen port is written here so vite.config.js can proxy /api to this worktree's
// server rather than a hardcoded 3001 that may belong to another worktree.
const portsFile = path.join(rootPath, '.dev-ports.json')
function rememberPort(port) {
  try {
    fs.writeFileSync(portsFile, JSON.stringify({ api: port, pid: process.pid, root: rootPath, at: new Date().toISOString() }, null, 2) + '\n')
  } catch {}
}
function forgetPort() {
  try {
    const info = JSON.parse(fs.readFileSync(portsFile, 'utf8'))
    if (info.pid === process.pid) fs.rmSync(portsFile, { force: true })
  } catch {}
}
function listen(port, attempt = 0) {
  const server = app.listen(port, () => {
    rememberPort(port)
    console.log(`Server running at http://localhost:${port}`)
    if (port !== BASE_PORT) console.log(`  (port ${BASE_PORT} was busy; Vite's /api proxy follows .dev-ports.json)`)
  })
  server.on('error', (e) => {
    if (e.code === 'EADDRINUSE' && attempt < PORT_TRIES) {
      console.warn(`Port ${port} is in use; trying ${port + 1}…`)
      listen(port + 1, attempt + 1)
      return
    }
    console.error(`Could not start the server on port ${port}: ${e.message}`)
    process.exit(1)
  })
}
process.on('exit', forgetPort)
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { forgetPort(); process.exit(0) })
listen(BASE_PORT)
