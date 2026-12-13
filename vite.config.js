import { defineConfig, loadEnv } from "vite"
import react from "@vitejs/plugin-react"
import { sentryVitePlugin } from "@sentry/vite-plugin"
import { execSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import http from "node:http"

// server/index.js writes the API port it actually got to .dev-ports.json, so several
// worktrees can run at once and each dev server proxies to its own API.
const apiPortFile = path.join(process.cwd(), ".dev-ports.json")
let apiPortMtime = 0
let apiTarget = null
function currentApiTarget() {
  try {
    const { mtimeMs } = fs.statSync(apiPortFile)
    if (mtimeMs !== apiPortMtime) {
      apiPortMtime = mtimeMs
      const info = JSON.parse(fs.readFileSync(apiPortFile, "utf8"))
      let alive = false
      try { process.kill(info.pid, 0); alive = true } catch {}
      apiTarget = alive && info.api ? `http://127.0.0.1:${info.api}` : null
    }
  } catch {
    apiPortMtime = 0
    apiTarget = null
  }
  return apiTarget
}

// Forward /api to the port in .dev-ports.json. Vite's proxy takes a fixed target at
// startup, which breaks when each worktree's API lands on a different port.
function apiProxy() {
  return {
    name: "worktree-api-proxy",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!/^\/api(?:\/|\?|$)/.test(req.url || "")) return next()
        const target = currentApiTarget()
        if (!target) {
          res.writeHead(502, { "content-type": "application/json" })
          res.end(JSON.stringify({ error: "API server is not running for this worktree. Start it with: node server/index.js" }))
          return
        }
        const url = new URL(target)
        const upstream = http.request(
          {
            hostname: url.hostname,
            port: url.port,
            path: req.url,
            method: req.method,
            headers: { ...req.headers, host: `${url.hostname}:${url.port}` },
          },
          (up) => {
            res.writeHead(up.statusCode || 502, up.headers)
            up.pipe(res)
          },
        )
        upstream.on("error", (e) => {
          if (!res.headersSent) {
            res.writeHead(502, { "content-type": "application/json" })
            res.end(JSON.stringify({ error: `API server on ${target} is not reachable`, detail: e.code || e.message }))
          } else {
            res.end()
          }
        })
        req.pipe(upstream)
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "")
  const release =
    env.SENTRY_RELEASE ||
    `portfolio@${execSync("git rev-parse --short HEAD").toString().trim()}`

  // Upload source maps to Sentry only when SENTRY_UPLOAD=1 is set in .env.
  const uploadToSentry = env.SENTRY_UPLOAD === "1"

  return {
    plugins: [
      react(),
      apiProxy(),
      ...(uploadToSentry
        ? [
            sentryVitePlugin({
              org: env.SENTRY_ORG || "aa-nr",
              project: env.SENTRY_PROJECT || "portfolio-frontend",
              authToken: env.SENTRY_AUTH_TOKEN,
              release: { name: release, inject: true },
              sourcemaps: { filesToDeleteAfterUpload: ["**/*.map"] },
            }),
          ]
        : []),
    ],
    build: {
      sourcemap: "hidden",
    },

  }
})
