import { useState, useEffect } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { m } from 'framer-motion'
import {
  Github, Linkedin, Mail, BookOpen, ArrowRight, FileText,
  Star, Quote, Layers, Award, Code2, Clock, Link2
} from 'lucide-react'
import PageTransition from '../components/PageTransition'
import SectionReveal from '../components/SectionReveal'
import { profile } from '../data/profile'
import Meta from '../components/Meta'
import AuthorHighlight from '../components/AuthorHighlight'
import ErrorBoundary from '../components/ErrorBoundary'
import ExploreNext from '../components/ExploreNext'
import { siteCounts, venuesByType, paperSummary, resolvedProjects, newsItems, researchGraph } from '../lib/content'
import { publications, byNewest } from '../lib/publications'
import { blogPosts } from '../data/blog'
import { usePrefersReducedMotion } from '../lib/browser'

const ResearchGraph = dynamic(() => import('../components/ResearchGraph'), { ssr: false })

/* ─── Lightweight Typewriter (replaces external react-type-animation) ─── */
function TypewriterLine({ lines, className = '' }) {
  const prefersReduced = usePrefersReducedMotion()
  const [lineIdx, setLineIdx] = useState(0)
  const [charIdx, setCharIdx] = useState(lines[0]?.length || 0)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (prefersReduced || !lines?.length) return
    const current = lines[lineIdx] || ''
    let delay = deleting ? 26 : 45
    if (!deleting && charIdx === current.length) delay = 2200
    if (deleting && charIdx === 0) delay = 280

    const timer = setTimeout(() => {
      if (!deleting) {
        if (charIdx < current.length) setCharIdx(c => c + 1)
        else setDeleting(true)
      } else {
        if (charIdx > 0) setCharIdx(c => c - 1)
        else {
          setDeleting(false)
          setLineIdx(i => (i + 1) % lines.length)
        }
      }
    }, delay)

    return () => clearTimeout(timer)
  }, [prefersReduced, lines, lineIdx, charIdx, deleting])

  const shown = prefersReduced ? lines[0] : (lines[lineIdx] || '').slice(0, charIdx)
  return (
    <span className={className}>
      {shown}
      {!prefersReduced && <span className="inline-block w-[2px] h-[1em] bg-gold-400 align-middle ml-0.5 animate-pulse" aria-hidden="true" />}
    </span>
  )
}

/* ─── Metric Value (renders accurate count on SSR and first paint without 0 flash) ─── */
function AnimatedCounter({ target, suffix = '' }) {
  return <span>{target}{suffix}</span>
}

const socialLinks = [
  { icon: <BookOpen size={18} />, href: profile.scholar, label: 'Google Scholar Profile' },
  { icon: <Github size={18} />, href: profile.github, label: 'GitHub' },
  { icon: <Linkedin size={18} />, href: profile.linkedin, label: 'LinkedIn' },
  ...(profile.orcid ? [{ icon: <Link2 size={18} />, href: profile.orcid, label: 'ORCID Profile' }] : []),
  { icon: <Mail size={18} />, href: `mailto:${profile.email}`, label: 'Email' },
]

export async function getStaticProps() {
  return {
    props: {
      counts: siteCounts(),
      journalVenues: venuesByType('journal'),
      conferenceVenues: venuesByType('conference'),
      recent: [...publications].sort(byNewest).slice(0, 3).map(paperSummary),
      featuredProjects: resolvedProjects().filter(p => p.featured).slice(0, 3)
        .map(({ id, title, status, description, tags }) => ({ id, title, status, description, tags })),
      recentBlog: blogPosts.slice(0, 2)
        .map(({ id, title, category, readTime, excerpt }) => ({ id, title, category, readTime, excerpt })),
      recentNews: newsItems().slice(0, 3),
      graph: researchGraph(),
    },
  }
}

export default function Home({
  counts, journalVenues, conferenceVenues,
  recent, featuredProjects, recentBlog, recentNews, graph,
}) {
  const compactStats = [
    {
      icon: <FileText size={15} />,
      value: counts.papers,
      label: 'Papers',
      items: [`${counts.published} published`, `${counts.underReview} in review`],
    },
    {
      icon: <Layers size={15} />,
      value: profile.researchInterests.length,
      label: 'Research Areas',
      items: ['Agentic AI · AI V&V', 'Safe Autonomy'],
    },
  ]

  const venueCards = [
    {
      icon: <BookOpen size={15} />,
      value: journalVenues.length,
      label: 'Journal Venues',
      venues: journalVenues,
      href: '/research/?type=journal',
    },
    {
      icon: <Award size={15} />,
      value: conferenceVenues.length,
      label: 'Conferences',
      venues: conferenceVenues,
      href: '/research/?type=conference',
    },
  ]

  const scholarUpdated = profile.scholarMetrics.lastUpdated
    ? new Date(profile.scholarMetrics.lastUpdated).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
    })
    : null

  return (
    <>
      <Meta
        title={`${profile.name} — ${profile.headline}`}
        description="AI researcher at IU Madinah & KFUPM working on agentic AI, trustworthy AI, AI verification and validation (V&V), and secure multi-agent systems."
      />

      <PageTransition>

        {/* ═══ HERO ═══ */}
        <section className="relative min-h-screen flex flex-col justify-center overflow-hidden">
          <div
            className="absolute inset-0 bg-grid-pattern"
            style={{ backgroundSize: '40px 40px' }}
            aria-hidden="true"
          />
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-radial-gold opacity-25 pointer-events-none"
            style={{ width: 'min(700px, 100vw)', height: 'min(700px, 100vw)' }}
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-12 w-full">
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">

              {/* Left column */}
              <div className="lg:col-span-7">

                {/* Status badge */}
                <m.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="mb-3 sm:mb-4"
                >
                  <div className="inline-flex items-center gap-2 px-3 py-1 border border-gold-500/30 bg-gold-500/5 rounded-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse flex-shrink-0" aria-hidden="true" />
                    <span className="font-mono text-xs text-gold-400 uppercase tracking-widest">
                      {profile.title} · IU Madinah · KFUPM
                    </span>
                  </div>
                </m.div>

                {/* Name — explicit space between spans keeps the accessible/SEO heading "Ali Akarma" */}
                <h1
                  className="font-display font-light text-parchment-100 leading-[1.02] mb-4"
                  style={{ fontSize: 'clamp(2.5rem, 6vw, 4.75rem)' }}
                >
                  <m.span
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                    className="block mb-1"
                  >
                    Ali
                  </m.span>{' '}
                  <m.span
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.3 }}
                    className="block gold-shimmer"
                  >
                    Akarma
                  </m.span>
                </h1>

                {/* Typing animation */}
                <m.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="font-mono text-base md:text-lg text-parchment-200 mb-4 min-h-[28px]"
                >
                  <span className="sr-only">{profile.heroLines[0]}</span>
                  <span aria-hidden="true">
                    <TypewriterLine lines={profile.heroLines} className="text-gold-300" />
                  </span>
                </m.div>

                {/* Bio */}
                <m.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                  className="max-w-2xl mb-5"
                >
                  <p className="font-body text-parchment-200 text-base sm:text-[17px] leading-[1.7] sm:text-justify [hyphens:none]">
                    {profile.bio(counts)}
                  </p>
                  <Link href="/about/" className="text-gold-400 hover:underline inline-flex items-center gap-1 font-mono text-xs mt-2.5">
                    Read background &rarr;
                  </Link>
                </m.div>

                {/* Core Research Thesis Card */}
                <m.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.75 }}
                  className="mb-6 max-w-2xl relative"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gold-500/40" aria-hidden="true" />
                  <div className="glass-card p-4 sm:p-5 pl-6 border border-gold-500/15 bg-gold-500/[0.02]">
                    <div className="flex gap-3">
                      <Quote size={18} className="text-gold-400/60 flex-shrink-0 mt-1" aria-hidden="true" />
                      <p className="font-display text-lg sm:text-xl text-parchment-100 italic leading-relaxed">
                        {profile.thesis}
                      </p>
                    </div>
                  </div>
                </m.div>

                {/* CTA buttons */}
                <m.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="flex flex-wrap items-center gap-3 mb-5"
                >
                  <Link
                    href="/research/"
                    className="group flex items-center gap-2 px-5 sm:px-7 py-3 bg-gold-500 text-noir-900 font-mono text-xs font-bold tracking-widest uppercase hover:bg-gold-400 transition-all min-h-[44px] shadow-lg shadow-gold-500/20"
                  >
                    View Research
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/projects/"
                    className="flex items-center gap-2 px-4 sm:px-5 py-3 border border-gold-500/40 text-gold-400 font-mono text-xs font-bold tracking-widest uppercase hover:bg-gold-500/10 transition-all min-h-[44px]"
                  >
                    Research Systems
                  </Link>
                  <Link
                    href="/contact/"
                    className="flex items-center gap-2 px-4 sm:px-5 py-3 border border-parchment-300/25 text-parchment-200 font-mono text-xs font-bold tracking-widest uppercase hover:border-gold-500/40 hover:text-gold-400 transition-all min-h-[44px]"
                  >
                    Contact
                  </Link>
                  <div className="flex gap-2">
                    <a
                      href={profile.scholar}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="View Google Scholar profile (opens in new tab)"
                      className="flex items-center justify-center w-11 h-11 border border-gold-500/40 text-gold-400 hover:bg-gold-500/10 transition-all"
                    >
                      <BookOpen size={18} aria-hidden="true" />
                    </a>
                    <a
                      href={profile.cv}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Download CV (opens in new tab)"
                      className="flex items-center justify-center w-11 h-11 border border-parchment-300/25 text-parchment-200 hover:border-parchment-300/50 transition-all"
                    >
                      <FileText size={18} aria-hidden="true" />
                    </a>
                  </div>
                </m.div>

                {/* Social links */}
                <m.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.9 }}
                  className="flex items-center gap-3"
                  aria-label="Social media links"
                >
                  {socialLinks.map(s => (
                    <a
                      key={s.label}
                      href={s.href}
                      target={s.href.startsWith('mailto') ? undefined : '_blank'}
                      rel={s.href.startsWith('mailto') ? undefined : 'noopener noreferrer'}
                      aria-label={s.label}
                      className="text-parchment-300/80 hover:text-gold-400 transition-all duration-200 hover:scale-110 p-1 min-h-[44px] min-w-[44px] flex items-center justify-center"
                    >
                      <span aria-hidden="true">{s.icon}</span>
                    </a>
                  ))}
                </m.div>
              </div>

              {/* Right column — research focus, compact counts, full-length venue boxes & Scholar card */}
              <div className="lg:col-span-5">
                <m.div
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.7, delay: 0.5 }}
                  className="space-y-3"
                >
                  {/* Featured Research Focus Card */}
                  <div className="glass-card p-4 sm:p-5 border-gold-500/20 bg-gold-500/[0.03]">
                    <p className="font-mono text-xs text-gold-400 uppercase tracking-[0.2em] mb-2">Current Research</p>
                    <div className="space-y-2.5">
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-gold-500/10 border border-gold-500/20 flex items-center justify-center flex-shrink-0">
                          <Star size={14} className="text-gold-400" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="font-display text-lg text-parchment-100 leading-snug">{profile.currentFocus.title}</p>
                          <p className="font-mono text-xs text-parchment-300 mt-0.5 uppercase">{profile.currentFocus.subtitle}</p>
                        </div>
                      </div>
                      <div className="h-px bg-gold-500/10" />
                      <p className="font-body text-sm text-parchment-200 leading-relaxed italic">
                        {profile.currentFocus.text}
                      </p>
                    </div>
                  </div>

                  {/* Compact count row + wide venue boxes showing every journal & conference name */}
                  <div className="grid grid-cols-2 gap-3">
                    {compactStats.map((stat, i) => (
                      <m.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.45 + i * 0.06 }}
                        className="glass-card p-4"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-display text-2xl text-gold-400 leading-none">
                            <AnimatedCounter target={stat.value} />
                          </span>
                          <span className="w-7 h-7 border border-gold-500/25 bg-gold-500/10 flex items-center justify-center text-gold-400 flex-shrink-0" aria-hidden="true">
                            {stat.icon}
                          </span>
                        </div>
                        <div className="font-mono text-xs text-parchment-100 font-medium">{stat.label}</div>
                        <p className="font-mono text-xs text-parchment-300 leading-relaxed mt-1">
                          {stat.items.map((item, idx) => (
                            <span key={item}>
                              <span className="whitespace-nowrap">
                                {item}{idx < stat.items.length - 1 ? '\u00A0·' : ''}
                              </span>{' '}
                            </span>
                          ))}
                        </p>
                      </m.div>
                    ))}

                    {venueCards.map((card, i) => (
                      <m.div
                        key={card.label}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.55 + i * 0.06 }}
                        className="col-span-2"
                      >
                        <Link
                          href={card.href}
                          className="glass-card p-4 block hover:border-gold-500/40 transition-all group"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <div className="flex items-baseline gap-2.5">
                              <span className="font-display text-2xl text-gold-400 leading-none">
                                <AnimatedCounter target={card.value} />
                              </span>
                              <span className="font-mono text-xs text-parchment-100 font-medium group-hover:text-gold-300 transition-colors">
                                {card.label}
                              </span>
                            </div>
                            <span className="w-7 h-7 border border-gold-500/25 bg-gold-500/10 flex items-center justify-center text-gold-400 flex-shrink-0" aria-hidden="true">
                              {card.icon}
                            </span>
                          </div>
                          <p className="font-mono text-xs text-parchment-200 leading-relaxed">
                            {card.venues.map((venue, idx) => (
                              <span key={venue}>
                                <span className="whitespace-nowrap">
                                  {venue}{idx < card.venues.length - 1 ? '\u00A0·' : ''}
                                </span>{' '}
                              </span>
                            ))}
                          </p>
                        </Link>
                      </m.div>
                    ))}
                  </div>

                  {/* Clickable Scholar metrics card — directly below Conferences */}
                  <a
                    href={profile.scholar}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="View full metrics on Google Scholar (opens in new tab)"
                    className="glass-card p-4 block hover:border-gold-500/40 transition-all group"
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <BookOpen size={13} className="text-gold-400" aria-hidden="true" />
                        <span className="font-mono text-xs text-gold-400 tracking-widest uppercase group-hover:underline">
                          Scholar Metrics
                        </span>
                      </div>
                      {scholarUpdated && (
                        <span className="font-mono text-xs text-parchment-300">
                          {scholarUpdated}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: 'Citations', value: profile.scholarMetrics.citations },
                        { label: 'h-index', value: profile.scholarMetrics.hIndex },
                        { label: 'i10-index', value: profile.scholarMetrics.i10Index },
                      ].map(metric => (
                        <div key={metric.label} className="text-center">
                          <div className="font-display text-2xl text-parchment-100">{metric.value}</div>
                          <div className="font-mono text-xs text-parchment-300">{metric.label}</div>
                        </div>
                      ))}
                    </div>
                  </a>
                </m.div>
              </div>
            </div>
          </div>

          {/* Scroll indicator */}
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-2"
            aria-hidden="true"
          >
            <span className="font-mono text-xs text-parchment-400/70 tracking-widest uppercase">scroll</span>
            <m.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-px h-8 bg-gradient-to-b from-gold-500/40 to-transparent"
            />
          </m.div>
        </section>

        {/* ═══ EXPLORE ═══ */}
        <ExploreNext current="/" counts={counts} heading="Explore the site" className="pb-4" />

        {/* ═══ RESEARCH VISION ═══ */}
        <SectionReveal>
          <section className="relative z-10 max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
            <div className="section-divider mb-12" />

            <div className="grid lg:grid-cols-12 gap-6 lg:gap-10 items-start mb-6">
              <div className="lg:col-span-4">
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-8 h-px bg-gold-500/60" aria-hidden="true" />
                  <span className="font-mono text-xs text-gold-400 tracking-widest uppercase">Research Vision</span>
                </div>
                <h2
                  className="font-display font-light text-parchment-100 leading-tight"
                  style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)' }}
                >
                  Why This <span className="gold-text italic">Research</span> Matters
                </h2>
              </div>

              <div className="lg:col-span-8">
                <div className="glass-card p-5 sm:p-6 border-l-2 border-gold-500/50">
                  <p className="font-body text-parchment-200 leading-relaxed text-base sm:text-[17px]">
                    {profile.researchVisionLead}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4 mb-6">
              {profile.researchPillars.map((pillar) => (
                <div key={pillar.title} className="glass-card p-5 border border-gold-500/15 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-xl text-gold-300 mb-2">{pillar.title}</h3>
                    <p className="font-body text-sm sm:text-[15px] text-parchment-200 leading-relaxed">
                      {pillar.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {profile.researchInterests.map(({ label: interest }) => (
                <span
                  key={interest}
                  className="flex items-center gap-1.5 px-3 py-1.5 glass-card border border-gold-500/15"
                >
                  <Star size={9} className="text-gold-400 flex-shrink-0" fill="currentColor" aria-hidden="true" />
                  <span className="font-mono text-xs text-parchment-200">{interest}</span>
                </span>
              ))}
            </div>
          </section>
        </SectionReveal>

        {/* ═══ RESEARCH GRAPH ═══ */}
        <SectionReveal>
          <section className="relative z-10 max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-16">
            <div className="section-divider mb-10" />
            <div className="flex items-center gap-4 mb-2">
              <div className="w-8 h-px bg-gold-500/60" aria-hidden="true" />
              <span className="font-mono text-xs text-gold-400 tracking-widest uppercase">Knowledge Graph</span>
            </div>
            <h2 className="font-display text-3xl text-parchment-100 mb-2">Research Landscape</h2>
            <p className="font-body text-sm sm:text-base text-parchment-300 mb-5 max-w-3xl">
              Themes across all {graph.paperCount} papers, sized by paper count. Two themes are linked when at least two papers share them. Select a theme to open its papers.
            </p>
            <div className="glass-card p-3 sm:p-5 border border-gold-500/10 overflow-hidden">
              <ErrorBoundary message="The D3 visualization failed to initialize. Please refresh the page.">
                <ResearchGraph graph={graph} />
              </ErrorBoundary>
            </div>
          </section>
        </SectionReveal>

        {/* ═══ RECENT PUBLICATIONS ═══ */}
        <SectionReveal>
          <section className="relative z-10 max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
            <div className="section-divider mb-12" />
            <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <div className="w-8 h-px bg-gold-500/60" aria-hidden="true" />
                  <span className="font-mono text-xs text-gold-400 tracking-widest uppercase">Latest Work</span>
                </div>
                <h2 className="font-display text-3xl text-parchment-100">Recent Publications</h2>
              </div>
              <Link
                href="/research/"
                className="font-mono text-xs text-gold-400 tracking-widest uppercase hover-underline flex items-center gap-1 self-end min-h-[44px]"
              >
                All {counts.papers} Papers <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>

            <div className="space-y-4">
              {recent.map((pub, i) => (
                <m.div
                  key={pub.id}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Link
                    href={pub.href}
                    className="block pub-card-accent glass-card p-5 pl-7 hover:border-gold-500/40 transition-all group"
                  >
                    <div className="flex flex-col sm:flex-row sm:flex-wrap items-start justify-between gap-3">
                      <div className="w-full sm:flex-1 sm:min-w-0">
                        <h3 className="font-display text-lg text-parchment-100 group-hover:text-gold-300 transition-colors mb-1 leading-snug">
                          {pub.title}
                        </h3>
                        <p className="font-mono text-xs text-parchment-300/90 mb-2 leading-relaxed">
                          <AuthorHighlight authors={pub.authorsStr} />
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap gap-1.5">
                            {pub.tags.slice(0, 3).map(tag => (
                              <span key={tag} className="tag-badge">{tag}</span>
                            ))}
                          </div>
                          <span className="font-mono text-xs text-gold-400 group-hover:underline inline-flex items-center gap-1">
                            View Paper <ArrowRight size={10} aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                      <span className={`w-full sm:w-auto font-mono text-[11px] sm:text-xs px-2.5 py-1 border rounded-sm break-words ${pub.status === 'published' ? 'bg-emerald-900/40 text-emerald-300 border-emerald-600/30'
                        : pub.status === 'accepted' ? 'bg-sky-900/40 text-sky-300 border-sky-600/30'
                          : 'bg-amber-900/40 text-amber-300 border-amber-600/30'
                        }`}>
                        {pub.label}
                      </span>
                    </div>
                  </Link>
                </m.div>
              ))}
            </div>

            <div className="mt-6 text-center">
              <Link
                href="/research/"
                className="inline-flex items-center gap-2 font-mono text-xs text-gold-400 tracking-widest uppercase hover:text-gold-300 transition-colors min-h-[44px]"
              >
                View Full Publication Archive <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>
          </section>
        </SectionReveal>

        {/* ═══ FEATURED RESEARCH SYSTEMS ═══ */}
        <SectionReveal>
          <section className="relative z-10 max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
            <div className="section-divider mb-12" />
            <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <div className="w-8 h-px bg-gold-500/60" aria-hidden="true" />
                  <span className="font-mono text-xs text-gold-400 tracking-widest uppercase">Systems &amp; Code</span>
                </div>
                <h2 className="font-display text-3xl text-parchment-100">Featured Research Systems</h2>
              </div>
              <Link
                href="/projects/"
                className="font-mono text-xs text-gold-400 tracking-widest uppercase hover-underline flex items-center gap-1 self-end min-h-[44px]"
              >
                All {counts.projects} Systems <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {featuredProjects.map((project, i) => (
                <m.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ delay: i * 0.1 }}
                  className="h-full"
                >
                  <Link
                    href={`/projects/#project-${project.id}`}
                    className="glass-card p-6 flex flex-col justify-between group hover:border-gold-500/40 transition-all h-full"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-8 h-8 border border-gold-500/20 bg-gold-500/5 flex items-center justify-center text-gold-400 flex-shrink-0">
                          <Code2 size={14} aria-hidden="true" />
                        </div>
                        <span className="font-mono text-xs text-gold-400 border border-gold-500/25 px-2 py-0.5 rounded-sm">
                          {project.status}
                        </span>
                      </div>
                      <h3 className="font-display text-xl text-parchment-100 group-hover:text-gold-300 transition-colors mb-2 leading-snug">
                        {project.title}
                      </h3>
                      <p className="font-body text-sm text-parchment-300 line-clamp-3 leading-relaxed mb-4">
                        {project.description}
                      </p>
                    </div>
                    <div>
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {project.tags.slice(0, 3).map(tag => (
                          <span key={tag} className="tag-badge">{tag}</span>
                        ))}
                      </div>
                      <span className="font-mono text-xs text-gold-400 group-hover:text-gold-300 flex items-center gap-1 group-hover:underline">
                        System Details <ArrowRight size={10} aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </m.div>
              ))}
            </div>

            <div className="mt-8 text-center">
              <Link
                href="/projects/"
                className="inline-flex items-center gap-2 font-mono text-xs text-gold-400 tracking-widest uppercase hover:text-gold-300 transition-colors min-h-[44px]"
              >
                Explore All Research Systems &amp; Projects <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>
          </section>
        </SectionReveal>

        {/* ═══ RESEARCH NOTES PREVIEW ═══ */}
        <SectionReveal>
          <section className="relative z-10 max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
            <div className="section-divider mb-12" />
            <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <div className="w-8 h-px bg-gold-500/60" aria-hidden="true" />
                  <span className="font-mono text-xs text-gold-400 tracking-widest uppercase">Writing</span>
                </div>
                <h2 className="font-display text-3xl text-parchment-100">Latest Research Notes</h2>
              </div>
              <Link
                href="/blog/"
                className="font-mono text-xs text-gold-400 tracking-widest uppercase hover-underline flex items-center gap-1 self-end min-h-[44px]"
              >
                All {counts.notes} Notes <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {recentBlog.map((post, i) => (
                <m.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ delay: i * 0.1 }}
                  className="h-full"
                >
                  <Link
                    href={`/blog/#note-${post.id}`}
                    className="glass-card pub-card-accent p-6 pl-7 flex flex-col justify-between group hover:border-gold-500/40 transition-all h-full"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="font-mono text-xs text-gold-400 border border-gold-500/25 px-2 py-0.5 rounded-sm">
                          {post.category}
                        </span>
                        <span className="font-mono text-xs text-parchment-300/80 flex items-center gap-1">
                          <Clock size={10} aria-hidden="true" /> {post.readTime}
                        </span>
                      </div>
                      <h3 className="font-display text-xl text-parchment-100 group-hover:text-gold-200 transition-colors mb-2 leading-snug">
                        {post.title}
                      </h3>
                      <p className="font-body text-sm text-parchment-300 line-clamp-3 leading-relaxed mb-4">
                        {post.excerpt}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-gold-400 tracking-widest uppercase inline-flex items-center gap-1 group-hover:underline mt-2">
                      Read Note Breakdown <ArrowRight size={11} aria-hidden="true" />
                    </span>
                  </Link>
                </m.div>
              ))}
            </div>
          </section>
        </SectionReveal>

        {/* ═══ RECENT NEWS & MILESTONES ═══ */}
        <SectionReveal>
          <section className="relative z-10 max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
            <div className="section-divider mb-12" />
            <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <div className="w-8 h-px bg-gold-500/60" aria-hidden="true" />
                  <span className="font-mono text-xs text-gold-400 tracking-widest uppercase">Timeline</span>
                </div>
                <h2 className="font-display text-3xl text-parchment-100">Recent Milestones</h2>
              </div>
              <Link
                href="/news/"
                className="font-mono text-xs text-gold-400 tracking-widest uppercase hover-underline flex items-center gap-1 self-end min-h-[44px]"
              >
                View Full Timeline <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>

            <div className="relative border-l border-gold-500/20 ml-3 space-y-6 pb-2">
              {recentNews.map((item) => (
                <div key={item.id} className="relative pl-6">
                  <span className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-gold-500 ring-4 ring-noir-900" aria-hidden="true" />
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                    <span className="font-mono text-xs text-gold-400 whitespace-nowrap">{item.date}</span>
                    <p className="font-display text-base text-parchment-100 leading-snug flex-1">
                      {item.href ? <Link href={item.href} className="hover:text-gold-300 transition-colors">{item.title}</Link> : item.title}
                      {item.venue && <span className="text-gold-400 font-mono text-sm"> — {item.venue}</span>}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </SectionReveal>

        {/* ═══ COLLABORATION CTA BANNER ═══ */}
        <SectionReveal>
          <section className="relative z-10 max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
            <div className="glass-card p-8 sm:p-12 border border-gold-500/25 bg-gold-500/[0.03] text-center relative overflow-hidden">
              <div className="max-w-2xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3 py-1 border border-gold-500/30 bg-gold-500/10 rounded-sm mb-4">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" aria-hidden="true" />
                  <span className="font-mono text-xs text-gold-400 tracking-widest uppercase">Open for Collaborations</span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl text-parchment-100 mb-4">
                  Building Verifiable, Secure <span className="gold-text italic">Agentic AI</span>
                </h2>
                <p className="font-body text-parchment-300 text-sm sm:text-base leading-relaxed mb-8">
                  {profile.collaboration}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <Link
                    href="/contact/"
                    className="px-8 py-3 bg-gold-500 text-noir-900 font-mono text-xs font-bold tracking-widest uppercase hover:bg-gold-400 transition-all min-h-[44px] shadow-lg shadow-gold-500/20"
                  >
                    Get In Touch
                  </Link>
                  <Link
                    href="/about/"
                    className="px-6 py-3 border border-gold-500/40 text-gold-400 font-mono text-xs tracking-widest uppercase hover:bg-gold-500/10 transition-all min-h-[44px]"
                  >
                    About The Researcher
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </SectionReveal>

      </PageTransition>
    </>
  )
}
