import { useState } from "react"
import { NavLink } from "react-router-dom"
import { Menu, Search } from "lucide-react"
import ThemeToggle from "./ThemeToggle"
import { Button } from "../ui/button"
import { PALETTE_EVENT } from "../CommandPalette"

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
                  isActive ? "bg-foreground/10 text-foreground" : "text-muted-foreground hover:text-foreground"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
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
            className="lg:hidden"
            aria-label="Open navigation"
            onClick={() => setOpen((prev) => !prev)}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>
      {open && (
        <div className="border-t border-border/60 bg-background/95 lg:hidden">
          <div className="container-wide flex flex-col gap-2 py-4">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm transition ${
                    isActive ? "bg-foreground/10 text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}
