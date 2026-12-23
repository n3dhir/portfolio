const STORAGE_KEY = "theme"

export function getStoredTheme() {
  if (typeof window === "undefined") return null
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    return value === "light" || value === "dark" ? value : null
  } catch {
    return null
  }
}

export function getPreferredTheme() {
  const stored = getStoredTheme()
  if (stored) return stored
  if (typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: light)").matches) {
    return "light"
  }
  return "dark"
}

export function applyTheme(theme) {
  const root = document.documentElement
  const isDark = theme === "dark"
  root.classList.toggle("dark", isDark)
  root.style.colorScheme = isDark ? "dark" : "light"

  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute("content", isDark ? "#0b1220" : "#f8fafc")
}

export function setTheme(theme) {
  const next = theme === "light" ? "light" : "dark"
  try {
    window.localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Ignore storage failures (private mode / blocked storage). Theme still applies for this session.
  }
  applyTheme(next)
  return next
}

export function toggleTheme() {
  const current = document.documentElement.classList.contains("dark") ? "dark" : "light"
  return setTheme(current === "dark" ? "light" : "dark")
}

export function initTheme() {
  applyTheme(getPreferredTheme())
}
