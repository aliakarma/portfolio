import { useEffect, useRef } from 'react'
import { m } from 'framer-motion'

export default function ParticleField() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const saveData = navigator.connection?.saveData
    const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2
    if (prefersReduced || saveData || lowCores) return

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    let animId
    let W = window.innerWidth
    let H = window.innerHeight

    const isMobile = W < 640
    const PARTICLE_COUNT = isMobile ? 32 : 64

    canvas.width = W
    canvas.height = H

    const makeStars = (count, w, h) =>
      Array.from({ length: count }, () => ({
        x:         Math.random() * w,
        y:         Math.random() * h,
        r:         Math.random() * 1.2 + 0.2,
        alpha:     Math.random() * 0.5 + 0.1,
        speed:     Math.random() * 0.15 + 0.02,
        drift:     (Math.random() - 0.5) * 0.05,
        amplitude: Math.random() * 1.5,
        offset:    Math.random() * Math.PI * 2,
      }))

    let stars = makeStars(PARTICLE_COUNT, W, H)

    /*
      Performance: drawn at 30 fps. Stars drift a fraction of a pixel per
      frame, so the extra frames were invisible, yet each one repainted a
      full-viewport canvas beneath every backdrop-blurred card — the second
      largest idle cost on the homepage. Movement scales with elapsed time
      (in 60 fps steps), so the drift speed is unchanged and no longer runs
      twice as fast on 120 Hz displays.
    */
    const FRAME_MS = 1000 / 30
    let last = 0

    function draw(now) {
      animId = requestAnimationFrame(draw)
      /* 4 ms of slack so a 60 Hz display reliably draws every other frame */
      if (now - last < FRAME_MS - 4) return
      const steps = last ? Math.min((now - last) / (1000 / 60), 4) : 1
      last = now

      const isLight = document.documentElement.classList.contains('light')
      const rgb = isLight ? '150, 104, 0' : '232, 169, 0'
      ctx.clearRect(0, 0, W, H)
      stars.forEach((s) => {
        s.y     -= s.speed * steps
        s.x     += (s.drift + Math.sin(now * 0.001 + s.offset) * 0.01 * s.amplitude) * steps
        s.alpha += (Math.random() - 0.5) * 0.008 * steps
        s.alpha  = Math.max(0.05, Math.min(0.6, s.alpha))

        if (s.y < -2)  { s.y = H + 2; s.x = Math.random() * W }
        if (s.x < 0)   { s.x = W }
        if (s.x > W)   { s.x = 0 }

        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${rgb}, ${s.alpha})`
        ctx.fill()
      })
    }

    let started = false
    const startLoop = () => {
      if (started || document.hidden) return
      started = true
      cancelAnimationFrame(animId)
      animId = requestAnimationFrame(draw)
    }

    /* Start only once the page is idle, so the decorative loop never competes
       with first paint and hydration (Lighthouse counted it in blocking time). */
    const usesIdle = typeof window.requestIdleCallback === 'function'
    const startHandle = usesIdle
      ? window.requestIdleCallback(startLoop, { timeout: 2000 })
      : window.setTimeout(startLoop, 2000)

    /*
      Performance Fix: debounced resize handler prevents rapid canvas resets
      and flickering. Stars are redistributed to the new viewport on resize.
    */
    let resizeTimer
    const onResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        W = window.innerWidth
        H = window.innerHeight
        canvas.width  = W
        canvas.height = H
        /* Redistribute stars so they don't cluster at old positions */
        stars = makeStars(PARTICLE_COUNT, W, H)
      }, 150)
    }

    window.addEventListener('resize', onResize, { passive: true })

    const handleVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(animId)
      } else if (started) {
        last = 0
        cancelAnimationFrame(animId)
        animId = requestAnimationFrame(draw)
      } else {
        startLoop()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      if (usesIdle) window.cancelIdleCallback(startHandle)
      else clearTimeout(startHandle)
      cancelAnimationFrame(animId)
      clearTimeout(resizeTimer)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 2.5, ease: 'easeOut' }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-full h-full pointer-events-none z-0"
        style={{ opacity: 0.6 }}
      />
    </m.div>
  )
}
