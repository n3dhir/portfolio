import { useEffect, useRef, useState } from "react"
import { NavLink, useLocation } from "react-router-dom"
import { Menu, Moon, Search, Sun } from "lucide-react"
import { Button } from "../ui/button"
import { PALETTE_EVENT } from "../CommandPalette"
import { getPreferredTheme, toggleTheme } from "../../lib/theme"

const links = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/experience", label: "Experience" },
  { to: "/projects", label: "Projects" },
  { to: "/skills", label: "Skills" },
  { to: "/education", label: "Education" },
  { to: "/contact", label: "Contact" },
  { to: "/resume", label: "Resume" },
  { to: "/stack", label: "Stack" },
  { to: "/activity", label: "Activity" },
]

export default function NavBar() {
  const [open, setOpen] = useState(false)
  const [theme, setThemeState] = useState(() => getPreferredTheme())
  const location = useLocation()
  const toggleRef = useRef(null)

  useEffect(() => {
    setOpen(false)
  }, [location.pathname, location.search, location.hash])

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [open])

  return (
    <header className={`sticky top-0 z-40 border-b border-border/60 backdrop-blur ${open ? 'bg-background/80 lg:bg-transparent' : 'bg-transparent'}`}>
      <div className="container-wide flex items-center justify-between py-4">
        {/* left area (kept intentionally empty on small screens so actions align right) */}
        <div className="flex-1 lg:flex-none" />
        <nav className="hidden items-center gap-2 lg:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm transition ${
                  isActive ? "bg-foreground/10 text-foreground" : "text-muted hover:text-foreground"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Search (Ctrl+K)"
            title="Search (Ctrl+K)"
            onClick={() => window.dispatchEvent(new Event(PALETTE_EVENT))}
          >
            <Search className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            aria-pressed={theme === "dark"}
            title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            onClick={() => setThemeState(toggleTheme())}
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          <Button
            ref={toggleRef}
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((prev) => !prev)}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>
      <div
        id="mobile-nav"
        className={`border-t border-border/60 bg-background/95 lg:hidden ${open ? "" : "hidden"}`}
      >
        <div className="container-wide flex flex-col gap-2 py-4">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm transition ${
                  isActive ? "bg-foreground/10 text-foreground" : "text-muted hover:text-foreground"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      </div>
    </header>
  )
}
