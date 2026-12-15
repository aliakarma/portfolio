import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useState, useMemo, useEffect, useRef } from 'react'
import { m } from 'framer-motion'
import {
  Clock, ArrowRight, Tag, ChevronDown, ChevronUp,
  MapPin, Image as ImageIcon, ExternalLink, Search, Link2, Check
} from 'lucide-react'
import Meta from '../components/Meta'
import PageTransition from '../components/PageTransition'
import SectionReveal from '../components/SectionReveal'
import GraphicalAbstract, { fullSizeUrl } from '../components/GraphicalAbstract'
import { blogPosts } from '../data/blog'
import { profile } from '../data/profile'
import { SITE_URL } from '../data/site'
import { jsonLd } from '../lib/jsonld'
import { siteCounts, papersByNote } from '../lib/content'
import { copyText, useLocationHash, useScrollToHash } from '../lib/browser'

export async function getStaticProps() {
  return { props: { counts: siteCounts(), papers: papersByNote() } }
}

const SORTED_POSTS = [...blogPosts].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
const CATEGORIES = ['All', ...new Set(SORTED_POSTS.map(p => p.category))]

const BLOG_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'Blog',
  name: `Research Notes | ${profile.name}`,
  url: `${SITE_URL}/blog/`,
  description: `Plain-language summaries of papers by ${profile.name} on agentic AI, trustworthy AI, AI verification and validation, and secure AI.`,
  publisher: {
    '@type': 'Person',
    name: profile.name,
    url: `${SITE_URL}/`,
  },
  blogPost: SORTED_POSTS.map((post) => ({
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    url: `${SITE_URL}/blog/#note-${post.id}`,
    keywords: post.tags,
    articleSection: post.category,
    author: {
      '@type': 'Person',
      name: profile.name,
      url: `${SITE_URL}/`,
    },
  })),
}

export default function Blog({ papers }) {
  const router = useRouter()
  const [expandedOverride, setExpandedOverride] = useState(undefined)
  const [opened, setOpened] = useState(() => new Set())
  const [category, setCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [copiedId, setCopiedId] = useState(null)
  const copyTimerRef = useRef(null)

  useEffect(() => () => clearTimeout(copyTimerRef.current), [])

  useEffect(() => {
    const clear = () => setExpandedOverride(undefined)
    router.events.on('hashChangeComplete', clear)
    router.events.on('routeChangeComplete', clear)
    return () => {
      router.events.off('hashChangeComplete', clear)
      router.events.off('routeChangeComplete', clear)
    }
  }, [router.events])

  const locationHash = useLocationHash(router)
  useScrollToHash(router)
  const hashMatch = locationHash.match(/#note-(\d+)/)
  const hashNoteId = hashMatch ? Number(hashMatch[1]) : null
  const expanded = expandedOverride !== undefined ? expandedOverride : hashNoteId

  const toggle = (id) => {
    const next = expanded === id ? null : id
    setExpandedOverride(next)
    if (next != null && !opened.has(next)) {
      setOpened(prev => new Set(prev).add(next))
    }
  }

  const handleCopyNoteLink = async (id) => {
    const url = `${SITE_URL}/blog/#note-${id}`
    if (await copyText(url)) {
      clearTimeout(copyTimerRef.current)
      setCopiedId(id)
      copyTimerRef.current = setTimeout(() => setCopiedId(null), 1800)
    }
  }

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return SORTED_POSTS.filter(post => {
      const catOk = category === 'All' || post.category === category
      const qOk =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        (post.summary && post.summary.toLowerCase().includes(q)) ||
        (post.keyContributions && post.keyContributions.some(c => c.toLowerCase().includes(q))) ||
        (post.implications && post.implications.toLowerCase().includes(q)) ||
        post.category.toLowerCase().includes(q) ||
        post.tags.some(t => t.toLowerCase().includes(q))
      return catOk && qOk
    })
  }, [category, searchQuery])

  return (
    <>
      <Meta
        title="Research Notes"
        description={`${blogPosts.length} plain-language summaries of papers by ${profile.name} on agentic AI, trustworthy AI, AI verification and validation, and secure AI.`}
      />
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(BLOG_JSONLD) }}
        />
      </Head>

      <PageTransition>
        <div className="min-h-screen pt-28 pb-24">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">

            <SectionReveal>
              <div className="mb-12">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-8 h-px bg-gold-500/60" aria-hidden="true" />
                  <span className="font-mono text-xs text-gold-400 tracking-widest uppercase">Writing</span>
                </div>
                <h1
                  className="font-display font-light text-parchment-100 mb-4"
                  style={{ fontSize: 'clamp(2.25rem, 8vw, 4.5rem)' }}
                >
                  Research <span className="gold-text italic">Notes</span>
                </h1>
                <p className="font-body text-parchment-300 max-w-2xl mb-6">
                  {blogPosts.length} plain-language summaries of my papers and preprints. Each covers the problem,
                  the main contributions, and what the results mean in practice, with a link to the full paper.
                </p>
                <div className="section-divider" />
              </div>
            </SectionReveal>

            {/* Search & Category Filter */}
            <div className="mb-8 p-4 glass-card border border-gold-500/10 space-y-4" role="search" aria-label="Filter research notes">
              <div className="relative">
                <label htmlFor="notes-search" className="sr-only">Search research notes</label>
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-parchment-400" aria-hidden="true" />
                <input
                  id="notes-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notes by title, topic, or summary…"
                  className="w-full bg-noir-800/80 border border-parchment-300/15 focus:border-gold-500/60 text-parchment-100 pl-10 pr-4 py-2.5 font-mono text-[16px] sm:text-xs outline-none transition-colors placeholder-parchment-400/50 rounded-sm min-h-[44px]"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      aria-pressed={category === cat}
                      className={`font-mono text-xs px-3 py-1.5 border rounded-sm transition-all min-h-[34px] ${category === cat
                        ? 'border-gold-500/60 bg-gold-500/15 text-gold-300'
                        : 'border-parchment-300/20 text-parchment-300 hover:border-gold-500/30'
                        }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-xs text-parchment-300" aria-live="polite">
                  Showing <span className="text-gold-400 font-semibold">{filtered.length}</span> of {blogPosts.length}
                </span>
              </div>
            </div>

            <div className="space-y-5" role="feed" aria-label="Research articles">
              {filtered.map((post, i) => {
                const isOpen = expanded === post.id
                const showAbstractImg = isOpen || opened.has(post.id)
                const paper = papers[post.id]

                return (
                  <m.article
                    key={post.id}
                    id={`note-${post.id}`}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ delay: Math.min(i, 4) * 0.03 }}
                    className="glass-card pub-card-accent pl-5 sm:pl-7 group scroll-mt-28"
                  >
                    <div className="p-4 sm:p-5">

                      {/* Meta row */}
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-3">
                        <span className="font-mono text-xs text-gold-400 border border-gold-500/25 px-2 py-0.5 rounded-sm">
                          {post.category}
                        </span>
                        <span className="flex items-center gap-1 font-mono text-xs text-parchment-300/80">
                          <Clock size={10} aria-hidden="true" />{post.readTime}
                        </span>
                        <span className="font-mono text-xs text-parchment-400/80">
                          {post.date.slice(0, 'YYYY-MM'.length)}
                        </span>
                        {paper && (
                          <span className="flex items-center gap-1 font-mono text-xs text-parchment-300/80 border border-parchment-400/20 px-2 py-0.5 rounded-sm">
                            <MapPin size={9} aria-hidden="true" />{paper.label}
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h2 className="font-display text-xl leading-snug text-parchment-100 mb-2 group-hover:text-gold-100 transition-colors">
                        {post.title}
                      </h2>

                      {/* Excerpt */}
                      <p className="font-body text-sm text-parchment-300 leading-relaxed mb-4">
                        {post.excerpt}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 mb-4">
                        {paper && (
                          <Link
                            href={paper.href}
                            className="inline-flex items-center gap-1 font-mono text-xs text-gold-400 hover:underline min-h-[36px]"
                          >
                            Read the paper: abstract, PDF, code &amp; BibTeX <ArrowRight size={11} aria-hidden="true" />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => handleCopyNoteLink(post.id)}
                          aria-label={`Copy link to ${post.title}`}
                          className="inline-flex items-center gap-1 font-mono text-xs text-parchment-400 hover:text-gold-400 transition-colors min-h-[36px]"
                        >
                          {copiedId === post.id
                            ? <><Check size={11} className="text-emerald-400" aria-hidden="true" /> Link copied</>
                            : <><Link2 size={11} aria-hidden="true" /> Copy link</>
                          }
                        </button>
                      </div>

                      {/* Tags + expand toggle */}
                      <div className="flex items-center justify-between pt-3 border-t border-noir-600/60 gap-3">
                        <div className="flex flex-wrap gap-1.5 min-w-0">
                          {post.tags.map(tag => (
                            <span key={tag} className="flex items-center gap-1 tag-badge">
                              <Tag size={8} aria-hidden="true" />{tag}
                            </span>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => toggle(post.id)}
                          aria-expanded={isOpen}
                          aria-controls={`post-content-${post.id}`}
                          aria-label={isOpen ? `Collapse ${post.title}` : `Expand ${post.title}`}
                          className="flex items-center gap-1.5 font-mono text-xs text-parchment-300 hover:text-gold-400 transition-colors flex-shrink-0 min-h-[36px] min-w-[60px] justify-end px-1"
                        >
                          {isOpen
                            ? <><ChevronUp size={11} aria-hidden="true" />Less</>
                            : <><ChevronDown size={11} aria-hidden="true" />More</>
                          }
                        </button>
                      </div>

                      {/* Expanded detail — `hidden` prevents invisible links from entering Tab order */}
                      <div
                        id={`post-content-${post.id}`}
                        hidden={!isOpen}
                        className={isOpen ? 'mt-5 pt-5 border-t border-gold-500/10' : undefined}
                      >
                        <div className="space-y-5">

                          {post.summary && (
                            <div>
                              <p className="font-mono text-xs text-gold-400/80 tracking-widest uppercase mb-2">Overview</p>
                              <p className="font-body text-sm text-parchment-200 leading-relaxed">{post.summary}</p>
                            </div>
                          )}

                          {post.keyContributions && (
                            <div>
                              <p className="font-mono text-xs text-gold-400/80 tracking-widest uppercase mb-2">Key Contributions</p>
                              <ul className="space-y-1.5">
                                {post.keyContributions.map((c, j) => (
                                  <li key={j} className="flex items-start gap-2 font-body text-sm text-parchment-200 leading-relaxed">
                                    <span className="text-gold-400 mt-1 flex-shrink-0" aria-hidden="true">›</span>{c}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {post.implications && (
                            <div>
                              <p className="font-mono text-xs text-gold-400/80 tracking-widest uppercase mb-2">Practical Implications</p>
                              <p className="font-body text-sm text-parchment-200 leading-relaxed">{post.implications}</p>
                            </div>
                          )}

                          {post.graphicalAbstract && showAbstractImg && (
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <p className="font-mono text-xs text-gold-400/80 tracking-widest uppercase flex items-center gap-1.5">
                                  <ImageIcon size={12} className="text-gold-400" aria-hidden="true" />
                                  Graphical Abstract
                                </p>
                                <a
                                  href={fullSizeUrl(post.graphicalAbstract)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-mono text-xs text-gold-400 hover:underline flex items-center gap-1"
                                >
                                  <ExternalLink size={10} aria-hidden="true" /> Open in New Tab
                                </a>
                              </div>
                              <div className="relative group rounded-md overflow-hidden border border-gold-500/20 bg-noir-900/60 p-1">
                                <GraphicalAbstract
                                  slug={post.graphicalAbstract}
                                  title={post.title}
                                  className="w-full h-auto max-h-[420px] object-contain rounded-md transition-transform duration-300 group-hover:scale-[1.01]"
                                />
                              </div>
                            </div>
                          )}

                        </div>
                      </div>

                    </div>
                  </m.article>
                )
              })}

              {filtered.length === 0 && (
                <div className="text-center py-16 text-parchment-300 font-mono text-sm" role="status">
                  No research notes match the selected filter.
                </div>
              )}
            </div>

            <SectionReveal delay={0.2}>
              <div className="mt-16 glass-card p-8 text-center border border-gold-500/20">
                <h2 className="font-display text-2xl text-parchment-100 mb-3">Stay Updated</h2>
                <p className="font-body text-parchment-300 text-sm mb-6">
                  Follow on Google Scholar for the latest publication updates and citation metrics.
                </p>
                <a
                  href={profile.scholar}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow on Google Scholar (opens in new tab)"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gold-500 text-noir-900 font-mono text-xs font-bold tracking-widest uppercase hover:bg-gold-400 transition-all min-h-[44px]"
                >
                  Follow on Google Scholar <ArrowRight size={12} aria-hidden="true" />
                </a>
              </div>
            </SectionReveal>

          </div>
        </div>
      </PageTransition>
    </>
  )
}
