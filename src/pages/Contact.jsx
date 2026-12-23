import { useState } from "react"
import { ArrowUpRight, Mail, Phone, Globe, Github, Linkedin } from "lucide-react"
import { cv } from "../data/cv"
import { Button } from "../components/ui/button"

const channels = (cv) => [
  { icon: Mail, label: cv.email, href: `mailto:${cv.email}` },
  { icon: Phone, label: cv.phone, href: `tel:${cv.phone}` },
  { icon: Globe, label: cv.website, href: cv.website },
  { icon: Github, label: cv.github, href: cv.github },
  { icon: Linkedin, label: cv.linkedin, href: cv.linkedin },
]

const initialForm = { name: "", email: "", message: "" }

export default function Contact() {
  const [form, setForm] = useState(initialForm)
  const [status, setStatus] = useState({ state: "idle", message: "" })

  const onChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    if (status.state === "error" || status.state === "sent") {
      setStatus({ state: "idle", message: "" })
    }
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    if (status.state === "sending") return

    setStatus({ state: "sending", message: "" })
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(data.error || "Could not send your message.")
      }

      setForm(initialForm)
      setStatus({ state: "sent", message: "Message sent. Thanks for reaching out." })
    } catch (error) {
      setStatus({
        state: "error",
        message: error.message || "Could not send your message. Please try again.",
      })
    }
  }

  const isSending = status.state === "sending"

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-3xl font-semibold">Contact</h2>
        <p className="mt-3 text-muted">
          Interested in collaborating or working together? Send a message here or reach out directly. I reply quickly.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-start">
        <section aria-labelledby="contact-form-heading" className="space-y-4">
          <div>
            <h3 id="contact-form-heading" className="text-xl font-semibold">Send a message</h3>
            <p className="mt-1 text-sm text-muted">I’ll get back to you by email.</p>
          </div>

          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-1.5">
              <label htmlFor="contact-name" className="text-sm font-medium">
                Name
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                maxLength={100}
                value={form.name}
                onChange={onChange}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted/70 focus-visible:ring-1 focus-visible:ring-ring"
                placeholder="Your name"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-email" className="text-sm font-medium">
                Email
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={form.email}
                onChange={onChange}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted/70 focus-visible:ring-1 focus-visible:ring-ring"
                placeholder="you@example.com"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-message" className="text-sm font-medium">
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                minLength={10}
                maxLength={5000}
                rows={6}
                value={form.message}
                onChange={onChange}
                className="w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted/70 focus-visible:ring-1 focus-visible:ring-ring"
                placeholder="Tell me about your project or question..."
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={isSending}>
                {isSending ? "Sending..." : "Send message"}
              </Button>
              <p
                role="status"
                aria-live="polite"
                className={`text-sm ${
                  status.state === "error"
                    ? "text-red-600 dark:text-red-400"
                    : status.state === "sent"
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-muted"
                }`}
              >
                {status.state === "sending" ? "Sending your message..." : status.message}
              </p>
            </div>
          </form>
        </section>

        <section aria-labelledby="contact-direct-heading" className="space-y-4">
          <div>
            <h3 id="contact-direct-heading" className="text-xl font-semibold">Other ways to reach me</h3>
            <p className="mt-1 text-sm text-muted">Prefer email, phone, or a profile? Use any of these.</p>
          </div>
          <div className="divide-y divide-border/60 border-y border-border/60">
            {channels(cv).map(({ icon: Icon, label, href }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noreferrer" : undefined}
                className="group flex items-center justify-between gap-4 py-3.5 text-sm text-muted transition hover:text-foreground"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0 transition group-hover:text-primary" />
                  <span className="truncate" title={label}>{label}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition group-hover:text-primary" />
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
