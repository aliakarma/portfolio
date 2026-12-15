import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { m, AnimatePresence } from 'framer-motion'
import { Menu, X, FileText } from 'lucide-react'
import { PAGES as navLinks } from '../data/nav'
import { profile } from '../data/profile'
import CommandPalette from './CommandPalette'
import ThemeToggle from './ThemeToggle'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [imgError, setImgError] = useState(false)
  const [navHeight, setNavHeight] = useState(64)
  const navRef = useRef(null)
  const menuBtnRef = useRef(null)
  const router = useRouter()

  /* Track scroll for backdrop blur */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* Close mobile menu via router event callback rather than setState-in-effect */
  useEffect(() => {
    const close = () => setMobileOpen(false)
    router.events.on('routeChangeStart', close)
    return () => router.events.off('routeChangeStart', close)
  }, [router.events])

  /* Measure full border-box height (including padding) so the mobile dropdown sits cleanly below */
  useEffect(() => {
    const el = navRef.current
    if (!el) return
    const measure = () => setNavHeight(Math.round(el.getBoundingClientRect().height))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [scrolled])

  /* Lock background scroll and close mobile menu on Escape, restoring focus */
  useEffect(() => {
    if (!mobileOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false)
        menuBtnRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [mobileOpen])

  const currentPath = (router.asPath || router.pathname).split('?')[0].split('#')[0]
  const normPath = currentPath.endsWith('/') ? currentPath : `${currentPath}/`
  const isLinkActive = (href) => {
    const linkPath = href.endsWith('/') ? href : `${href}/`
    return linkPath === '/' ? normPath === '/' : normPath === linkPath || normPath.startsWith(linkPath)
  }

  return (
    <header>
      <nav
        ref={navRef}
        aria-label="Primary navigation"
        className={`nav-enter fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled
          ? 'bg-noir-900/92 backdrop-blur-md border-b border-gold-500/10 py-3'
          : 'bg-transparent py-5'
          }`}
      >
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/">
            <m.div
              whileHover={{ scale: 1.03 }}
              className="flex items-center gap-3 cursor-pointer"
            >
              <div className="w-10 h-10 border border-gold-500/40 bg-gold-500/10 flex items-center justify-center overflow-hidden flex-shrink-0">
                {imgError ? (
                  <span className="font-display text-gold-400 text-base font-bold" aria-hidden="true">A</span>
                ) : (
                  <picture className="contents">
                    <source srcSet="/profile-384.avif" type="image/avif" />
                    <source srcSet="/profile-384.webp" type="image/webp" />
                    <img
                      src="/profile-384.png"
                      alt=""
                      width={40}
                      height={40}
                      className="w-full h-full object-cover"
                      onError={() => setImgError(true)}
                    />
                  </picture>
                )}
              </div>
              <span className="font-display text-parchment-100 text-lg font-medium tracking-wide">
                Ali <span className="text-gold-400">Akarma</span>
              </span>
            </m.div>
          </Link>

          <div className="flex items-center gap-1 lg:gap-3">
          {/* Desktop nav links */}
          <div className="hidden lg:flex items-center gap-1">
            <ul className="flex items-center gap-0.5 list-none">
              {navLinks.map((link) => {
                const active = isLinkActive(link.href)
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? 'page' : undefined}
                      className={`relative block px-3 py-2 font-mono text-xs tracking-widest uppercase transition-colors duration-200 hover-underline ${active ? 'text-gold-400 nav-active' : 'text-parchment-300 hover:text-parchment-100'
                        }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
            <a
              href={profile.cv}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Download CV (opens in new tab)"
              className="ml-3 flex items-center gap-1.5 px-4 py-1.5 border border-gold-500/40 text-gold-400 font-mono text-xs tracking-widest uppercase hover:bg-gold-500/10 transition-all rounded-sm min-h-[36px]"
            >
              <FileText size={11} aria-hidden="true" /> CV
            </a>
          </div>

          <CommandPalette />
          <ThemeToggle />

          {/* Mobile & tablet hamburger — min 44px touch target */}
          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMobileOpen(open => !open)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            className="lg:hidden text-parchment-200 hover:text-gold-400 transition-colors p-2 -mr-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
          </div>
        </div>
      </nav>

      {/* Mobile & tablet dropdown + backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <m.div
            key="mobile-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 z-30 bg-noir-900/80 backdrop-blur-sm lg:hidden"
          />
        )}
        {mobileOpen && (
          <m.nav
            key="mobile-menu"
            id="mobile-menu"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            style={{ top: `${navHeight}px` }}
            className="fixed left-0 right-0 z-40 bg-noir-900 border-b border-gold-500/25 lg:hidden overflow-y-auto max-h-[calc(100vh-4.5rem)] shadow-2xl"
          >
            <div className="max-w-4xl mx-auto px-6 py-5">
              <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-1 list-none">
                {navLinks.map((link) => {
                  const active = isLinkActive(link.href)
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={`flex items-center min-h-[48px] py-3 font-mono text-sm tracking-widest uppercase border-b border-parchment-300/10 ${
                          active ? 'text-gold-400 font-semibold' : 'text-parchment-200 hover:text-gold-300'
                        }`}
                      >
                        {link.label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
              <div className="pt-4">
                <a
                  href={profile.cv}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Download CV (opens in new tab)"
                  className="flex items-center justify-center gap-2 w-full py-3 bg-gold-500/15 border border-gold-500/40 text-gold-400 font-mono text-xs tracking-widest uppercase rounded-sm min-h-[48px]"
                >
                  <FileText size={14} aria-hidden="true" /> Download CV
                </a>
              </div>
            </div>
          </m.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
