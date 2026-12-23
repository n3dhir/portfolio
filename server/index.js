import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'
import dotenv from 'dotenv'
import * as Sentry from '@sentry/node'
import githubRouter from './github.js'
import chatRouter from './chat.js'
import contactRouter from './contact.js'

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
const PORT = process.env.PORT || 3000
app.set("trust proxy", 1)

const distPath = path.join(__dirname, '..', 'dist')
const rootPath = path.join(__dirname, '..')

app.use(express.json({ limit: "16kb" }))
app.use('/api/github', githubRouter)
app.use('/api/chat', chatRouter)
app.use('/api/contact', contactRouter)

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

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`)
})
