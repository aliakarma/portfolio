import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../lib/browser'

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], summary, .glass-card, [data-cursor="interactive"]'
const TEXT_INPUT_SELECTOR =
  'input[type="text"], input[type="email"], input[type="search"], input[type="url"], input[type="tel"], input[type="password"], input[type="number"], textarea, select, [contenteditable="true"]'

/*
  Desktop-only custom gold-edged arrow pointer (no halo ring, no spotlight).
  Updates GPU transform directly in pointermove with zero animation loop.
*/
export default function CursorEffects() {
  const prefersReduced = usePrefersReducedMotion()
  const arrowRef = useRef(null)

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') return
    const fineMq = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (!fineMq.matches) return

    const root = document.documentElement
    let active  = false
    let targetX = -999
    let targetY = -999
    let mode    = 'default' // 'default' | 'interactive' | 'text'
    let pressed = false

    const applyVisualState = () => {
      if (!arrowRef.current) return
      const showArrow = active && mode !== 'text'
      const aScale = pressed ? 0.88 : mode === 'interactive' ? 1.08 : 1
      arrowRef.current.style.opacity = showArrow ? '1' : '0'
      arrowRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) scale(${aScale})`
    }

    const deactivate = () => {
      active = false
      root.classList.remove('custom-cursor-active')
      applyVisualState()
    }

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') {
        deactivate()
        return
      }
      targetX = e.clientX
      targetY = e.clientY
      if (!active) {
        active = true
        root.classList.add('custom-cursor-active')
      }

      const el = e.target instanceof Element ? e.target : null
      if (el?.closest(TEXT_INPUT_SELECTOR)) {
        mode = 'text'
      } else if (el?.closest(INTERACTIVE_SELECTOR)) {
        mode = 'interactive'
      } else {
        mode = 'default'
      }

      applyVisualState()
    }

    const onPointerDown = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return
      pressed = true
      applyVisualState()
    }

    const onPointerUp = () => {
      if (!pressed) return
      pressed = false
      applyVisualState()
    }

    const onTouchStart = () => deactivate()
    const onMouseLeave = () => deactivate()
    const onFineChange = (e) => { if (!e.matches) deactivate() }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    document.addEventListener('mouseleave', onMouseLeave)
    fineMq.addEventListener?.('change', onFineChange)

    return () => {
      deactivate()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('touchstart', onTouchStart)
      document.removeEventListener('mouseleave', onMouseLeave)
      fineMq.removeEventListener?.('change', onFineChange)
    }
  }, [prefersReduced])

  if (prefersReduced) return null

  return (
    <div
      ref={arrowRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[9999] opacity-0 transition-opacity duration-100 will-change-transform"
      style={{ transformOrigin: '2px 2px' }}
    >
      <svg
        width="22"
        height="24"
        viewBox="0 0 22 24"
        fill="none"
        style={{ filter: 'drop-shadow(0 2px 6px rgba(232, 169, 0, 0.35))' }}
      >
        <path
          d="M2.2 1.8L18.4 12.1L10.7 13.7L6.8 20.8L2.2 1.8Z"
          fill="#0b0c16"
          stroke="#f4c040"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <circle cx="2.5" cy="2.2" r="1.1" fill="#fdeebf" />
      </svg>
    </div>
  )
}
