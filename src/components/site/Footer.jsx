import { useEffect, useState } from "react"
import { Github, Linkedin, Mail } from "lucide-react"
import { cv } from "../../data/cv"

function formatToday() {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date())
}

export default function Footer() {
  const [lastUpdated, setLastUpdated] = useState("")

  useEffect(() => {
    setLastUpdated(formatToday())
  }, [])

  return (
    <footer className="border-t border-border/60 py-8">
      <div className="container-wide flex flex-col justify-between gap-3 text-sm text-muted md:flex-row md:items-center">
        <div className="space-y-1">
          <p>© {new Date().getFullYear()} Nadhir Halbouni. All rights reserved.</p>
          {lastUpdated ? (
            <p className="text-xs text-muted/70">Last updated: {lastUpdated}</p>
          ) : null}
        </div>
        <div className="flex items-center gap-1">
          <a
            href={cv.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="rounded-md p-2 transition hover:text-primary"
          >
            <Github className="h-4 w-4" />
          </a>
          <a
            href={cv.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
            className="rounded-md p-2 transition hover:text-primary"
          >
            <Linkedin className="h-4 w-4" />
          </a>
          <a href={`mailto:${cv.email}`} aria-label="Email" className="rounded-md p-2 transition hover:text-primary">
            <Mail className="h-4 w-4" />
          </a>
        </div>
      </div>
    </footer>
  )
}
