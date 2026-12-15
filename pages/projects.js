import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useState, useRef, useMemo, useEffect } from 'react'
import { m, AnimatePresence } from 'framer-motion'
import { X, Code2, Github, ExternalLink, ArrowRight, Search } from 'lucide-react'
import Meta from '../components/Meta'
import PageTransition from '../components/PageTransition'
import SectionReveal from '../components/SectionReveal'
import ProjectCard from '../components/ProjectCard'
import { SITE_URL } from '../data/site'
import { profile } from '../data/profile'
import { jsonLd } from '../lib/jsonld'
import { siteCounts, resolvedProjects } from '../lib/content'
import { useModal, useLocationHash, useScrollToHash } from '../lib/browser'

export async function getStaticProps() {
  return { props: { counts: siteCounts(), projects: resolvedProjects() } }
}

const PROG_LANGS = new Set(['Python', 'Julia', 'Dart', 'Node.js', 'JavaScript', 'TypeScript', 'TLA+'])

const extractLanguages = (techs = []) => {
  const langs = new Set()
  for (const t of techs) {
    if (PROG_LANGS.has(t)) langs.add(t)
    else if (t.includes('TLA+')) langs.add('TLA+')
  }
  return [...langs]
}

const projectsJsonLd = (projects) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: `Research Systems | ${profile.name}`,
  url: `${SITE_URL}/projects/`,
  description: `Open-source research systems by ${profile.name}.`,
  numberOfItems: projects.length,
  itemListElement: projects.map((p, i) => {
    const langs = extractLanguages(p.technologies)
    return {
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'SoftwareSourceCode',
        name: p.title,
        description: p.description,
        ...(langs.length ? { programmingLanguage: langs } : {}),
        keywords: [...new Set([...(p.tags || []), ...(p.technologies || [])])],
        author: { '@type': 'Person', name: profile.name, url: `${SITE_URL}/` },
        ...(p.github ? { codeRepository: p.github } : {}),
      },
    }
  }),
})

const STATUS_FILTERS = ['All', 'Published', 'Accepted', 'Under Review', 'Research', 'Open Source']

/* ─── Project Modal ─── */
function ProjectModal({ project, onClose }) {
  const linkedPaper = project.paper
  const dialogRef = useRef(null)
  const closeRef = useRef(null)

  useModal(dialogRef, closeRef, onClose)

  return (
    <m.div
      role="dialog"
      aria-modal="true"
      aria-label={`Project details: ${project.title}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-noir-900/90 backdrop-blur-md"
      onClick={onClose}
    >
      <m.div
        ref={dialogRef}
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        transition={{ duration: 0.15 }}
        onClick={e => e.stopPropagation()}
        className="glass-card max-w-3xl w-full p-6 sm:p-10 border border-gold-500/20 relative max-h-[92vh] overflow-y-auto shadow-2xl"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close project details"
          className="sticky top-0 float-right z-10 text-parchment-200 hover:text-parchment-100 transition-colors p-2 min-h-[44px] min-w-[44px] flex items-center justify-center bg-noir-800/85 border border-gold-500/20 rounded-full"
        >
          <X size={20} aria-hidden="true" />
        </button>

        <div className="flex items-start gap-4 mb-6 sm:mb-8 pr-12">
          <div className="w-12 h-12 border border-gold-500/30 bg-gold-500/10 flex items-center justify-center flex-shrink-0">
            <Code2 size={20} className="text-gold-400" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-2xl sm:text-3xl text-parchment-100 leading-tight mb-1">{project.title}</h2>
            <span className={`font-mono text-xs tracking-widest uppercase px-2 py-0.5 border rounded-sm inline-block ${project.status === 'Published' ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5' : 'border-gold-500/30 text-gold-400 bg-gold-500/5'
              }`}>
              {project.status}
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            <div>
              <p className="font-mono text-xs text-gold-400 tracking-[0.2em] uppercase mb-3">Overview</p>
              <p className="font-body text-parchment-200 text-base leading-relaxed">{project.description}</p>
            </div>

            {project.problem && (
              <div>
                <p className="font-mono text-xs text-gold-400 tracking-[0.2em] uppercase mb-3">The Problem</p>
                <p className="font-body text-parchment-300 text-sm leading-relaxed">{project.problem}</p>
              </div>
            )}

            {project.approach && (
              <div>
                <p className="font-mono text-xs text-gold-400 tracking-[0.2em] uppercase mb-3">Technical Approach</p>
                <p className="font-body text-parchment-300 text-sm leading-relaxed">{project.approach}</p>
              </div>
            )}

            {project.results && (
              <div>
                <p className="font-mono text-xs text-gold-400 tracking-[0.2em] uppercase mb-3">Key Results</p>
                <p className="font-body text-parchment-300 text-sm leading-relaxed">{project.results}</p>
              </div>
            )}
          </div>

          <div className="space-y-8">
            <div>
              <p className="font-mono text-xs text-gold-400 tracking-[0.2em] uppercase mb-4">Technologies</p>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map(tech => (
                  <span key={tech} className="tag-badge text-xs">{tech}</span>
                ))}
              </div>
            </div>

            {linkedPaper && (
              <div className="p-4 border border-gold-500/20 bg-gold-500/5 rounded-sm">
                <p className="font-mono text-xs text-gold-400/90 tracking-widest uppercase mb-3">Paper · {project.status}</p>
                <p className="font-display text-sm text-parchment-100 leading-snug mb-3">{linkedPaper.title}</p>
                <Link
                  href={linkedPaper.href}
                  className="font-mono text-xs text-gold-400 hover:underline flex items-center gap-1"
                >
                  View in publications <ArrowRight size={10} aria-hidden="true" />
                </Link>
              </div>
            )}

            <div className="space-y-3 pt-4 border-t border-noir-600">
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-3 border border-gold-500/40 text-gold-400 font-mono text-xs tracking-widest uppercase hover:bg-gold-500/10 transition-all"
                >
                  <Github size={14} aria-hidden="true" /> View Source
                </a>
              )}
              {project.demo && (
                <a
                  href={project.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-3 bg-gold-500 text-noir-900 font-mono text-xs tracking-widest uppercase hover:bg-gold-400 transition-all font-bold"
                >
                  <ExternalLink size={14} aria-hidden="true" /> Live Demo
                </a>
              )}
            </div>
          </div>
        </div>
      </m.div>
    </m.div>
  )
}

export default function Projects({ projects }) {
  const router = useRouter()
  const [selectedOverride, setSelectedOverride] = useState(undefined)
  const [statusFilter, setStatusFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    const clear = () => setSelectedOverride(undefined)
    router.events.on('hashChangeComplete', clear)
    router.events.on('routeChangeComplete', clear)
    return () => {
      router.events.off('hashChangeComplete', clear)
      router.events.off('routeChangeComplete', clear)
    }
  }, [router.events])

  const locationHash = useLocationHash(router)
  useScrollToHash(router)
  const hashMatch = locationHash.match(/#project-(\d+)/)
  const hashProject = hashMatch ? projects.find(p => p.id === Number(hashMatch[1])) ?? null : null
  const selected = selectedOverride !== undefined ? selectedOverride : hashProject

  const closeModal = () => {
    setSelectedOverride(null)
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#project-')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
    }
  }

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return projects.filter(p => {
      const s = statusFilter === 'All' || p.status === statusFilter
      const match =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q)) ||
        p.technologies.some(t => t.toLowerCase().includes(q))
      return s && match
    })
  }, [projects, statusFilter, searchQuery])

  const featured = filtered.filter(p => p.featured)
  const other = filtered.filter(p => !p.featured)

  return (
    <>
      <Meta
        title="Research Systems & Projects"
        description={`${projects.length} open-source research systems by ${profile.name}: agentic AI frameworks, governance layers, security tooling, and simulation testbeds.`}
      />
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(projectsJsonLd(projects)) }}
        />
      </Head>

      <PageTransition>
        <div className="min-h-screen pt-28 pb-24">
          <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">

            <SectionReveal>
              <div className="mb-12">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-8 h-px bg-gold-500/60" aria-hidden="true" />
                  <span className="font-mono text-xs text-gold-400 tracking-widest uppercase">Projects</span>
                </div>
                <h1
                  className="font-display font-light text-parchment-100 mb-4"
                  style={{ fontSize: 'clamp(2.25rem, 8vw, 4.5rem)' }}
                >
                  Research <span className="gold-text italic">Systems</span>
                </h1>
                <p className="font-body text-parchment-300 max-w-2xl">
                  Open-source code behind the research: agentic AI frameworks, governance layers, security tooling,
                  and simulation testbeds. Systems linked to a paper show that paper's status.
                </p>
                <div className="section-divider mt-8" />
              </div>
            </SectionReveal>

            {/* Filter & Search Bar */}
            <div className="mb-10 p-4 glass-card border border-gold-500/10 space-y-4" role="search" aria-label="Filter research systems">
              <div className="relative">
                <label htmlFor="project-search" className="sr-only">Search research systems</label>
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-parchment-400" aria-hidden="true" />
                <input
                  id="project-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search systems by name, technology, or topic…"
                  className="w-full bg-noir-800/80 border border-parchment-300/15 focus:border-gold-500/60 text-parchment-100 pl-10 pr-4 py-2.5 font-mono text-[16px] sm:text-xs outline-none transition-colors placeholder-parchment-400/50 rounded-sm min-h-[44px]"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {STATUS_FILTERS.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatusFilter(s)}
                      aria-pressed={statusFilter === s}
                      className={`font-mono text-xs px-3 py-1.5 border rounded-sm transition-all min-h-[36px] ${statusFilter === s
                        ? 'border-gold-500/60 bg-gold-500/15 text-gold-300'
                        : 'border-parchment-300/20 text-parchment-300 hover:border-gold-500/30'
                        }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-xs text-parchment-300" aria-live="polite">
                  Showing <span className="text-gold-400 font-semibold">{filtered.length}</span> of {projects.length} systems
                </span>
              </div>
            </div>

            {featured.length > 0 && (
              <div className="mb-16">
                <h2 className="font-display text-2xl text-parchment-100 mb-6">Featured Projects</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  {featured.map((project, i) => (
                    <m.div
                      key={project.id}
                      id={`project-${project.id}`}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: Math.min(i, 5) * 0.04 }}
                      className="scroll-mt-28"
                    >
                      <ProjectCard project={project} onClick={() => setSelectedOverride(project)} />
                    </m.div>
                  ))}
                </div>
              </div>
            )}

            {other.length > 0 && (
              <div>
                <h2 className="font-display text-2xl text-parchment-100 mb-6">
                  {featured.length > 0 ? 'All Other Projects' : 'Matching Projects'}
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  {other.map((project) => (
                    <div
                      key={project.id}
                      id={`project-${project.id}`}
                      className="scroll-mt-28"
                    >
                      <ProjectCard project={project} onClick={() => setSelectedOverride(project)} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {filtered.length === 0 && (
              <div className="text-center py-20 text-parchment-300 font-mono text-sm" role="status">
                No research systems match the selected filters.
              </div>
            )}

          </div>
        </div>

        <AnimatePresence>
          {selected && (
            <ProjectModal project={selected} onClose={closeModal} />
          )}
        </AnimatePresence>
      </PageTransition>
    </>
  )
}
