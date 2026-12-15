import { useSyncExternalStore } from 'react'
import { Sun, Moon } from 'lucide-react'

/*
  Light/dark switch. The theme lives as a class on <html> (set before paint by
  public/theme-init.js); this reads it with a MutationObserver-backed store so
  every toggle on the page stays in sync, and saves the choice to localStorage.
*/
const subscribe = (cb) => {
  const mo = new MutationObserver(cb)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => mo.disconnect()
}
const isLight = () => document.documentElement.classList.contains('light')

export default function ThemeToggle() {
  const light = useSyncExternalStore(subscribe, isLight, () => false)

  const toggle = () => {
    const next = !isLight()
    document.documentElement.classList.toggle('light', next)
    document.documentElement.classList.toggle('dark', !next)
    const tc = document.querySelector('meta[name="theme-color"]')
    if (tc) tc.setAttribute('content', next ? '#faf7f0' : '#08080f')
    try { localStorage.setItem('theme', next ? 'light' : 'dark') } catch { /* storage blocked */ }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}
      title={light ? 'Dark mode' : 'Light mode'}
      className="flex items-center justify-center text-parchment-300 hover:text-gold-400 transition-colors min-h-[44px] min-w-[44px] lg:min-h-[36px] lg:min-w-[36px] lg:border lg:border-parchment-300/20 lg:hover:border-gold-500/40 rounded-sm"
    >
      {light ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
    </button>
  )
}
