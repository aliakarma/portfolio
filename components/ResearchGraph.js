import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { m, AnimatePresence } from 'framer-motion'
import { groupColors } from '../data/researchThemes'
import { useIsTouch, usePrefersReducedMotion } from '../lib/browser'

/* Theme → filtered publication archive. */
const topicHref = (tag) => `/research/?tag=${encodeURIComponent(tag)}`
const nodeRadius = (count) => 7.5 + 2.4 * Math.sqrt(count)

/*
  `graph` comes from researchGraph() in lib/content.js, computed from the
  papers at build time. This component only draws it.
*/
export default function ResearchGraph({ graph }) {
  const containerRef = useRef(null)
  const svgRef       = useRef(null)
  const router       = useRouter()
  const routerRef    = useRef(router)
  const [tooltip, setTooltip] = useState(null)
  const [loaded,  setLoaded]  = useState(false)
  const isTouch = useIsTouch()
  const prefersReduced = usePrefersReducedMotion()

  useEffect(() => { routerRef.current = router }, [router])

  useEffect(() => {
    let sim, cleanup, io, tipTimer, resizeTimer
    let cancelled = false

    const init = async () => {
      let d3
      try {
        const [force, selection, drag] = await Promise.all([
          import('d3-force'),
          import('d3-selection'),
          import('d3-drag'),
        ])
        d3 = { ...force, ...selection, ...drag }
      } catch (err) {
        console.error('D3 load error:', err)
        if (!cancelled) setLoaded(true)
        return
      }
      if (cancelled || !svgRef.current) return

      const svg = d3.select(svgRef.current)
      let W = svgRef.current.clientWidth || 700
      let H = W < 640 ? 320 : W < 1024 ? 350 : 380
      svg.attr('viewBox', `0 0 ${W} ${H}`).attr('preserveAspectRatio', 'xMidYMid meet')
      svg.selectAll('*').remove()

      const defs = svg.append('defs')
      const glow = defs.append('filter').attr('id', 'glow').attr('x', '-50%').attr('y', '-50%').attr('width', '200%').attr('height', '200%')
      glow.append('feGaussianBlur').attr('stdDeviation', '3').attr('result', 'coloredBlur')
      const feMerge = glow.append('feMerge')
      feMerge.append('feMergeNode').attr('in', 'coloredBlur')
      feMerge.append('feMergeNode').attr('in', 'SourceGraphic')

      const total = Math.max(graph.nodes.length, 1)
      const nodes = graph.nodes.map((n, i) => {
        const angle = (2 * Math.PI * i) / total
        return {
          ...n,
          r: nodeRadius(n.count),
          x: W / 2 + Math.cos(angle) * (W * 0.34),
          y: H / 2 + Math.sin(angle) * (H * 0.28),
        }
      })
      const edges = graph.edges.map(e => ({ ...e }))
      const strength = (d) => Math.min(d.shared, 8)

      sim = d3.forceSimulation(nodes)
        .alphaMin(0.012)
        .force('link',      d3.forceLink(edges).id(d => d.id).distance(d => 155 - strength(d) * 5))
        .force('charge',    d3.forceManyBody().strength(-460))
        .force('center',    d3.forceCenter(W / 2, H / 2))
        .force('collision', d3.forceCollide().radius(d => Math.max(d.r + 28, d.id.length * 3.35 + 10)).iterations(4))
        .force('x',         d3.forceX(W / 2).strength(0.02))
        .force('y',         d3.forceY(H / 2).strength(0.08))

      const link = svg.append('g').selectAll('line')
        .data(edges)
        .join('line')
        .style('stroke', 'rgb(var(--line) / 0.18)')
        .attr('stroke-width', d => 0.5 + strength(d) * 0.4)

      const TOOLTIP_W = 320
      const TOOLTIP_H = 170
      const CURSOR_DX = 12
      const EDGE = 8
      const clampTooltip = (clientX, clientY) => {
        const vw = window.innerWidth || document.documentElement.clientWidth
        const vh = window.innerHeight || document.documentElement.clientHeight
        return {
          x: Math.max(EDGE, Math.min(clientX, vw - TOOLTIP_W - CURSOR_DX - EDGE)),
          y: Math.max(EDGE, Math.min(clientY - 10, vh - TOOLTIP_H - EDGE)),
        }
      }

      const node = svg.append('g').selectAll('g')
        .data(nodes)
        .join('g')
        .attr('cursor', 'pointer')
        .call(
          d3.drag()
            .on('start', (event, d) => {
              if (!event.active) sim.alphaTarget(0.3).restart()
              d.fx = d.x; d.fy = d.y
            })
            .on('drag', (event, d) => { d.fx = event.x; d.fy = event.y })
            .on('end',  (event, d) => {
              if (!event.active) sim.alphaTarget(0)
              d.fx = null; d.fy = null
            })
        )
        .on('mouseenter', (event, d) => {
          setTooltip({ node: d, ...clampTooltip(event.clientX, event.clientY) })
        })
        .on('mousemove', (event) => {
          const pos = clampTooltip(event.clientX, event.clientY)
          setTooltip(prev => prev ? { ...prev, ...pos } : prev)
        })
        .on('mouseleave', () => setTooltip(null))
        .on('click', (event, d) => {
          if (event.pointerType === 'touch') {
            clearTimeout(tipTimer)
            setTooltip({ node: d, ...clampTooltip(event.clientX, event.clientY) })
            tipTimer = setTimeout(() => setTooltip(null), 2000)
            return
          }
          routerRef.current.push(topicHref(d.id))
        })

      node.append('circle')
        .attr('r', d => d.r + 8)
        .attr('fill', 'none')
        .attr('stroke', d => groupColors[d.group])
        .attr('stroke-width', 1)
        .attr('stroke-opacity', 0.2)

      node.append('circle')
        .attr('r', d => d.r)
        .attr('fill', d => groupColors[d.group])
        .attr('fill-opacity', 0.14)
        .attr('stroke', d => groupColors[d.group])
        .attr('stroke-width', 1.5)
        .attr('filter', 'url(#glow)')

      /* Paper count inside the node */
      node.append('text')
        .text(d => d.count)
        .attr('text-anchor', 'middle')
        .attr('dy', '0.35em')
        .attr('font-family', 'var(--font-jetbrains), ui-monospace, monospace')
        .attr('font-size', '10px')
        .attr('font-weight', '600')
        .attr('fill', d => groupColors[d.group])

      node.append('text')
        .text(d => d.id)
        .attr('text-anchor', 'middle')
        .attr('dy', d => d.r + 17)
        .attr('font-family', 'var(--font-jetbrains), ui-monospace, monospace')
        .attr('font-size', '10.5px')
        .style('fill', 'rgb(var(--parchment-200) / 0.92)')
        .attr('paint-order', 'stroke')
        .style('stroke', 'rgb(var(--noir-800))')
        .attr('stroke-width', 3.5)
        .attr('stroke-linejoin', 'round')

      const renderPositions = () => {
        nodes.forEach(d => {
          const half = Math.max(d.r + 6, d.id.length * 3.15) + 6
          d.x = Math.max(half, Math.min(W - half, d.x))
          d.y = Math.max(d.r + 8, Math.min(H - d.r - 24, d.y))
        })
        link
          .attr('x1', d => d.source.x).attr('y1', d => d.source.y)
          .attr('x2', d => d.target.x).attr('y2', d => d.target.y)
        node.attr('transform', d => `translate(${d.x},${d.y})`)
      }

      sim.on('tick', renderPositions)

      if (prefersReduced) {
        sim.stop()
        for (let i = 0; i < 120; i++) sim.tick()
        renderPositions()
      }

      const onResize = () => {
        clearTimeout(resizeTimer)
        resizeTimer = setTimeout(() => {
          if (!svgRef.current) return
          const nextW = svgRef.current.clientWidth || 700
          const nextH = nextW < 640 ? 320 : nextW < 1024 ? 350 : 380
          W = nextW
          H = nextH
          svg.attr('viewBox', `0 0 ${W} ${H}`)
          sim.force('center', d3.forceCenter(W / 2, H / 2))
          sim.force('x', d3.forceX(W / 2).strength(0.02))
          sim.force('y', d3.forceY(H / 2).strength(0.08))
          if (prefersReduced) {
            for (let i = 0; i < 40; i++) sim.tick()
            renderPositions()
          } else {
            sim.alpha(0.3).restart()
          }
        }, 150)
      }
      window.addEventListener('resize', onResize, { passive: true })

      /* Pause simulation when offscreen to avoid idle CPU ticks */
      if (!prefersReduced && containerRef.current && 'IntersectionObserver' in window) {
        io = new IntersectionObserver(([entry]) => {
          if (!sim) return
          if (entry.isIntersecting) {
            if (sim.alpha() > sim.alphaMin()) sim.restart()
          } else {
            sim.stop()
          }
        })
        io.observe(containerRef.current)
      }

      cleanup = () => {
        clearTimeout(tipTimer)
        clearTimeout(resizeTimer)
        window.removeEventListener('resize', onResize)
        io?.disconnect()
        sim.stop()
        svg.selectAll('*').remove()
      }
      setLoaded(true)
    }

    init()
    return () => {
      cancelled = true
      if (cleanup) cleanup()
    }
  }, [graph, prefersReduced])

  const byCount = [...graph.nodes].sort((a, b) => b.count - a.count)

  return (
    <div ref={containerRef} className="relative w-full">
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center" aria-live="polite">
          <p className="font-mono text-xs text-parchment-400 animate-pulse">Initializing graph…</p>
        </div>
      )}

      <svg
        ref={svgRef}
        role="img"
        aria-label={`Research graph: ${graph.nodes.length} themes across ${graph.paperCount} papers. The same themes are listed as links below.`}
        className="w-full rounded-sm h-[320px] sm:h-[350px] lg:h-[380px]"
        style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.5s' }}
      />

      {/* Legend */}
      <div className="flex flex-wrap gap-x-3 gap-y-1.5 mt-2 justify-center">
        {Object.entries(groupColors).map(([group, color]) => (
          <div key={group} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} aria-hidden="true" />
            <span className="font-mono text-xs text-parchment-300/80 capitalize">{group}</span>
          </div>
        ))}
        <span className="font-mono text-xs text-parchment-400/80 ml-1">
          · {isTouch ? 'tap a node for details' : 'click a node to open its papers · drag to explore'}
        </span>
      </div>

      {/* The same themes as real links: keyboard, screen-reader and touch friendly */}
      <nav aria-label="Browse papers by theme" className="mt-3 pt-3 border-t border-gold-500/10">
        <p className="font-mono text-xs text-parchment-300/85 mb-2">
          Built from {graph.paperCount} papers — select a theme to view matching papers:
        </p>
        <ul className="flex flex-wrap gap-1.5">
          {byCount.map(n => (
            <li key={n.id}>
              <Link
                href={topicHref(n.id)}
                className="inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-1 border border-parchment-300/20 rounded-sm text-parchment-200 hover:border-gold-500/40 hover:text-gold-300 transition-colors min-h-[34px] sm:min-h-[30px]"
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: groupColors[n.group] }} aria-hidden="true" />
                {n.id}
                <span className="text-gold-400">{n.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <AnimatePresence>
        {tooltip && (
          <m.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="fixed z-50 pointer-events-none"
            style={{ left: tooltip.x + 12, top: tooltip.y }}
          >
            <div className="glass-card border border-gold-500/25 p-3 max-w-xs shadow-xl">
              <p className="font-display text-base text-parchment-100 mb-1">{tooltip.node.id}</p>
              <p className="font-body text-xs text-parchment-300 leading-relaxed mb-2">{tooltip.node.description}</p>
              <p className="font-mono text-xs text-gold-400">
                {tooltip.node.count} paper{tooltip.node.count !== 1 ? 's' : ''}{isTouch ? ' · open from list below' : ' · click to view'}
              </p>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}
