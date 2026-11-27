import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react'

const noop = () => () => {}

const getHashSnapshot = () => window.location.hash || ''
const getHashServerSnapshot = () => ''

export function useLocationHash(router) {
  const subscribe = useCallback((cb) => {
    window.addEventListener('hashchange', cb)
    router?.events?.on('hashChangeComplete', cb)
    router?.events?.on('routeChangeComplete', cb)
    return () => {
      window.removeEventListener('hashchange', cb)
      router?.events?.off('hashChangeComplete', cb)
      router?.events?.off('routeChangeComplete', cb)
    }
  }, [router])

  return useSyncExternalStore(subscribe, getHashSnapshot, getHashServerSnapshot)
}

/* Smoothly scrolls to a DOM id after mount or cross-page hash navigation. */
export function useScrollToHash(router) {
  const hash = useLocationHash(router)
  const prefersReduced = usePrefersReducedMotion()

  useEffect(() => {
    if (!hash || hash.length < 2) return
    const targetId = hash.slice(1)
    let timer
    const scrollTarget = () => {
      const el = document.getElementById(targetId)
      if (!el) return
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' })
    }
    const raf = window.requestAnimationFrame(() => {
      timer = setTimeout(scrollTarget, 60)
    })
    return () => {
      window.cancelAnimationFrame(raf)
      if (timer) clearTimeout(timer)
    }
  }, [hash, prefersReduced])
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
      mq.addEventListener('change', cb)
      return () => mq.removeEventListener('change', cb)
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false
  )
}

export function useIsTouch() {
  return useSyncExternalStore(
    noop,
    () => 'ontouchstart' in window || navigator.maxTouchPoints > 0,
    () => false
  )
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

/* Locks background scroll, traps Tab focus inside dialogRef, and handles Escape. */
export function useModal(dialogRef, closeRef, onClose) {
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const previouslyFocused = document.activeElement
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus({ preventScroll: true })

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCloseRef.current?.()
        return
      }
      if (e.key !== 'Tab' || !dialogRef.current) return
      const focusables = [...dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR)]
      if (!focusables.length) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = originalOverflow
      previouslyFocused?.focus?.()
    }
  }, [dialogRef, closeRef])
}

/* Copies text using Clipboard API with a hidden textarea fallback. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const el = document.createElement('textarea')
      el.value = text
      el.setAttribute('readonly', '')
      el.style.position = 'fixed'
      el.style.opacity = '0'
      document.body.appendChild(el)
      el.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(el)
      return ok
    } catch {
      return false
    }
  }
}
