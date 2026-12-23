import { Router } from "express"
import nodemailer from "nodemailer"
import { captureError } from "./sentry.js"

const MAX_NAME = 100
const MAX_EMAIL = 254
const MAX_MESSAGE = 5000
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const hits = new Map()
const LIMIT = 10
const WINDOW_MS = 15 * 60 * 1000

function checkLimit(ip) {
  const now = Date.now()
  if (hits.size > 2000) {
    for (const [key, entry] of hits) {
      if (now - entry.start > WINDOW_MS) hits.delete(key)
    }
  }
  const entry = hits.get(ip)
  if (!entry || now - entry.start > WINDOW_MS) {
    hits.set(ip, { count: 1, start: now })
    return true
  }
  entry.count += 1
  return entry.count <= LIMIT
}

function readField(value, max) {
  if (typeof value !== "string") return ""
  return value.trim().slice(0, max)
}

function stripHeaderValue(value) {
  return String(value).replace(/[\r\n]+/g, " ").trim()
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function isConfigured() {
  return Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD)
}

function createTransport() {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  })
}

const router = Router()

router.post("/", async (req, res) => {
  try {
    if (!isConfigured()) {
      return res.status(503).json({ error: "Contact form is not configured yet." })
    }
    if (!checkLimit(req.ip)) {
      return res.status(429).json({ error: "Too many messages. Please try again later." })
    }

    const name = stripHeaderValue(readField(req.body?.name, MAX_NAME))
    const email = stripHeaderValue(readField(req.body?.email, MAX_EMAIL))
    const message = readField(req.body?.message, MAX_MESSAGE)

    if (!name) return res.status(400).json({ error: "Name is required." })
    if (!email) return res.status(400).json({ error: "Email is required." })
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: "Enter a valid email address." })
    if (!message) return res.status(400).json({ error: "Message is required." })
    if (message.length < 10) {
      return res.status(400).json({ error: "Message is too short." })
    }

    const to = process.env.CONTACT_TO_EMAIL || "nadhir.halbouni5@gmail.com"
    const subject = `Portfolio contact from ${name}`
    const text = [
      `Name: ${name}`,
      `Email: ${email}`,
      "",
      "Message:",
      message,
    ].join("\n")

    const html = `
      <div style="font-family:system-ui,-apple-system,sans-serif;line-height:1.5;color:#111">
        <h2 style="margin:0 0 16px">New portfolio contact</h2>
        <p style="margin:0 0 8px"><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p style="margin:0 0 16px"><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p style="margin:0 0 8px"><strong>Message:</strong></p>
        <pre style="margin:0;white-space:pre-wrap;font:inherit">${escapeHtml(message)}</pre>
      </div>
    `.trim()

    const transporter = createTransport()
    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.GMAIL_USER}>`,
      to,
      replyTo: email,
      subject,
      text,
      html,
    })

    res.json({ ok: true })
  } catch (err) {
    captureError(err, req)
    res.status(502).json({ error: "Could not send your message right now. Please try again later." })
  }
})

export default router
