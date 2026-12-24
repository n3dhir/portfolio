import { mkdirSync, writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = dirname(fileURLToPath(import.meta.url))
const outPath = resolve(__dirname, "../src/generated/build-date.json")

function resolveDate() {
  // Allow reproducible builds by supplying an explicit date.
  const explicit = process.env.BUILD_DATE
  if (explicit && /^\d{4}-\d{2}-\d{2}$/.test(explicit)) return explicit

  const epoch = process.env.SOURCE_DATE_EPOCH
  if (epoch && /^\d+$/.test(epoch)) {
    return new Date(Number(epoch) * 1000).toISOString().slice(0, 10)
  }

  return new Date().toISOString().slice(0, 10) // YYYY-MM-DD (UTC)
}

const date = resolveDate()

mkdirSync(dirname(outPath), { recursive: true })
writeFileSync(outPath, JSON.stringify({ date }, null, 2) + "\n")

console.log(`[build-date] wrote ${outPath} (${date})`)
