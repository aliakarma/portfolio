import { useEffect, useState } from 'react'
import { m, useScroll, useSpring } from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import { usePrefersReducedMotion } from '../lib/browser'

/* Thin gold reading-progress bar under the navbar, plus a back-to-top button. */
export default function ScrollProgress() {
  const prefersReduced = usePrefersReducedMotion()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 })
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 800)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <m.div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-[55] origin-left bg-gradient-to-r from-gold-600 via-gold-400 to-gold-200"
        style={{ scaleX: prefersReduced ? scrollYProgress : scaleX }}
      />
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })}
        aria-label="Back to top"
        aria-hidden={!showTop}
        tabIndex={showTop ? 0 : -1}
        className={`fixed bottom-6 right-6 z-40 w-11 h-11 flex items-center justify-center glass-card border-gold-500/30 text-gold-400 hover:text-gold-300 transition-all duration-300 ${showTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'}`}
      >
        <ArrowUp size={18} aria-hidden="true" />
      </button>
    </>
  )
}
