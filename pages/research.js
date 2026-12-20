import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useState, useMemo, useDeferredValue, useEffect, useCallback } from 'react'
import { m, AnimatePresence } from 'framer-motion'
import {
  Filter, BookOpen, ExternalLink, TrendingUp, FileText,
  Layers, ChevronDown, ChevronUp, Search, X, Calendar
} from 'lucide-react'
import Meta from '../components/Meta'
import PageTransition from '../components/PageTransition'
import SectionReveal from '../components/SectionReveal'
import PublicationCard from '../components/PublicationCard'
import PublicationCharts from '../components/PublicationCharts'
import { profile } from '../data/profile'
import { jsonLd } from '../lib/jsonld'
import { publications, underReviewPublications, allPublications, byNewest, isFirstAuthor, toIsoDate } from '../lib/publications'
import { siteCounts, noteIdsByPaper } from '../lib/content'
import { useScrollToHash } from '../lib/browser'

const ALL_TAGS = [...new Set(allPublications.flatMap(p => p.tags))].sort()

export async function getStaticProps() {
  return { props: { counts: siteCounts(), noteIds: noteIdsByPaper() } }
}

const normalize = (value) => String(value ?? '').trim().toLowerCase()

const TYPE_FILTERS = ['All', 'selected', 'first_author', 'conference', 'journal', 'book_chapter', 'preprint']
const STATUS_FILTERS = ['All', 'published', 'accepted', 'under_review', 'planned']
const SELECTED_IDS = new Set(profile.selectedPublications.map(s => s.id))

const TYPE_LABELS = {
  All: 'All Types',
  selected: 'Selected / Flagship',
  first_author: 'First Author Papers',
  conference: 'Conference',
  journal: 'Journal',
  book_chapter: 'Book Chapter',
  preprint: 'Preprint',
}

const STATUS_LABELS = {
  All: 'All',
  published: 'Published',
  accepted: 'Accepted',
  under_review: 'Under Review',
  planned: 'Planned',
}

const firstSentence = (text) => {
  if (!text) return undefined
  const m = String(text).match(/^[^.!?]+[.!?]/)
  return m ? m[0] : String(text).slice(0, 240)
}

/*
  ScholarlyArticle structured data — concise per-paper metadata keeps <head> lean
  while exposing every published/accepted work to academic crawlers.
*/
const SCHOLARLY_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Publications by Ali Akarma',
  itemListElement: publications
    .filter(p => p.status === 'published' || p.status === 'accepted')
    .map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'ScholarlyArticle',
        headline: p.title,
        author: p.authorsStr.split(', ').map(name => ({ '@type': 'Person', name })),
        datePublished: toIsoDate(p.date),
        isPartOf: {
          '@type': p.type === 'journal' ? 'Periodical' : p.type === 'book_chapter' ? 'Book' : 'Event',
          name: p.venue,
        },
        about: p.tags,
        ...(p.abstract ? { description: firstSentence(p.abstract) } : {}),
        ...((p.url || p.doi) ? { sameAs: p.url || p.doi, url: p.url || p.doi } : {}),
      },
    })),
}

export default function Research({ counts: siteTotals, noteIds }) {
  const router = useRouter()
  useScrollToHash(router)
  const [statusOverride, setStatusOverride] = useState(undefined)
  const [typeOverride, setTypeOverride] = useState(undefined)
  const [tagOverride, setTagOverride] = useState(undefined)
  const [searchQuery, setSearchQuery] = useState('')
  const [tagsExpanded, setTagsExpanded] = useState(undefined)

  /* Clear local overrides whenever route query updates from external links (e.g. ResearchGraph) */
  useEffect(() => {
    const clear = () => {
      setStatusOverride(undefined)
      setTypeOverride(undefined)
      setTagOverride(undefined)
    }
    router.events.on('routeChangeComplete', clear)
    return () => router.events.off('routeChangeComplete', clear)
  }, [router.events])

  const urlStatus = router.isReady && STATUS_FILTERS.includes(router.query.status) ? router.query.status : 'All'
  const urlType = router.isReady && TYPE_FILTERS.includes(router.query.type) ? router.query.type : 'All'
  const urlTag = router.isReady && typeof router.query.tag === 'string' && ALL_TAGS.includes(router.query.tag)
    ? router.query.tag
    : null

  const statusFilter = statusOverride !== undefined ? statusOverride : urlStatus
  const typeFilter = typeOverride !== undefined ? typeOverride : urlType
  const tagFilter = tagOverride !== undefined ? tagOverride : urlTag
  const showTags = tagsExpanded !== undefined ? tagsExpanded : Boolean(tagFilter)

  const syncQuery = useCallback((next) => {
    const q = {}
    if (next.status && next.status !== 'All') q.status = next.status
    if (next.type && next.type !== 'All') q.type = next.type
    if (next.tag) q.tag = next.tag
    router.replace({ pathname: '/research/', query: q }, undefined, { shallow: true })
  }, [router])

  const selectStatus = (s) => {
    setStatusOverride(s)
    syncQuery({ status: s, type: typeFilter, tag: tagFilter })
  }
  const selectType = (t) => {
    setTypeOverride(t)
    syncQuery({ status: statusFilter, type: t, tag: tagFilter })
  }
  const selectTag = useCallback((tag) => {
    const next = tag === tagFilter ? null : tag
    setTagOverride(next)
    if (next) setTagsExpanded(true)
    syncQuery({ status: statusFilter, type: typeFilter, tag: next })
  }, [tagFilter, statusFilter, typeFilter, syncQuery])
  const clearAll = () => {
    setStatusOverride('All')
    setTypeOverride('All')
    setTagOverride(null)
    setSearchQuery('')
    router.replace('/research/', undefined, { shallow: true })
  }

  const deferredStatus = useDeferredValue(statusFilter)
  const deferredType = useDeferredValue(typeFilter)
  const deferredTag = useDeferredValue(tagFilter)
  const deferredSearch = useDeferredValue(searchQuery)

  const filtered = useMemo(() => {
    const sFilter = deferredStatus
    const tFilter = deferredType
    const gFilter = deferredTag
    const needle = normalize(deferredSearch)

    const sourceList =
      sFilter === 'All'
        ? allPublications
        : sFilter === 'under_review' || sFilter === 'planned'
          ? underReviewPublications
          : publications

    return sourceList
      .filter(p => {
        const pStatus = normalize(p.status)
        const s =
          sFilter === 'All' ||
          pStatus === normalize(sFilter)
        const t =
          tFilter === 'All'
            ? true
            : tFilter === 'selected'
              ? SELECTED_IDS.has(p.id)
              : tFilter === 'first_author'
                ? isFirstAuthor(p)
                : normalize(p.type) === normalize(tFilter)
        const g = !gFilter || p.tags.some(tag => normalize(tag) === normalize(gFilter))
        const q =
          !needle ||
          normalize(p.title).includes(needle) ||
          normalize(p.authorsStr).includes(needle) ||
          normalize(p.venue).includes(needle) ||
          normalize(p.venueShort).includes(needle) ||
          normalize(p.abstract).includes(needle) ||
          p.tags.some(tag => normalize(tag).includes(needle))
        return s && t && g && q
      })
      .sort((a, b) => {
        const rank = (p) => (normalize(p.status) === 'planned' ? 2 : normalize(p.status) === 'under_review' ? 1 : 0)
        const diff = rank(a) - rank(b)
        if (diff !== 0) return diff
        return byNewest(a, b)
      })
  }, [deferredStatus, deferredType, deferredTag, deferredSearch])

  const counts = {
    published: publications.filter(p => p.status === 'published').length,
    accepted: publications.filter(p => p.status === 'accepted').length,
    review: underReviewPublications.filter(p => p.status === 'under_review').length,
    planned: underReviewPublications.filter(p => p.status === 'planned').length,
    total: allPublications.length,
  }

  const sourceTotal =
    deferredStatus === 'All'
      ? allPublications.length
      : deferredStatus === 'under_review'
        ? counts.review
        : deferredStatus === 'planned'
          ? counts.planned
          : publications.length

  const hasActiveFilters = statusFilter !== 'All' || typeFilter !== 'All' || Boolean(tagFilter) || Boolean(searchQuery)

  const publicationList = useMemo(() => (
    <div className="space-y-4">
      {filtered.map((pub, i) => (
        <PublicationCard
          key={pub.id}
          pub={pub}
          index={i}
          noteId={noteIds[pub.id] ?? null}
          onTagClick={selectTag}
          activeTag={tagFilter}
        />
      ))}
    </div>
  ), [filtered, noteIds, tagFilter, selectTag])

  return (
    <>
      <Meta
        title="Research Archive"
        description={`${siteTotals.published} peer-reviewed publications, ${siteTotals.underReview} manuscripts under review${siteTotals.planned ? `, and ${siteTotals.planned} planned` : ''} by ${profile.name} on agentic AI, trustworthy AI, AI verification and validation, and secure AI.`}
      />
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(SCHOLARLY_JSONLD) }}
        />
      </Head>

      <PageTransition>
        <div className="min-h-screen pt-28 pb-24">
          <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">

            {/* HEADER */}
            <SectionReveal>
              <div className="mb-14">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-8 h-px bg-gold-500/60" aria-hidden="true" />
                  <span className="font-mono text-xs text-gold-400 tracking-widest uppercase">Publications</span>
                </div>
                <h1
                  className="font-display font-light text-parchment-100 mb-4"
                  style={{ fontSize: 'clamp(2rem, 5vw, 4rem)' }}
                >
                  Research <span className="gold-text italic">Archive</span>
                </h1>
                <p className="font-body text-parchment-300 max-w-2xl mb-8">
                  {siteTotals.published} peer-reviewed publications, {siteTotals.underReview} manuscripts under review{siteTotals.planned ? `, and ${siteTotals.planned} planned` : ''} on agentic AI,
                  trustworthy AI, AI verification and validation, and secure AI. Search or filter by status, type, or topic. Most papers
                  also have a plain-language{' '}
                  <Link href="/blog/" className="text-gold-400 underline underline-offset-2 decoration-gold-500/50 hover:decoration-gold-400">research note</Link>.
                </p>
                <div className="section-divider" />
              </div>
            </SectionReveal>

            {/* STATS */}
            <SectionReveal>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4 mb-10">
                {[
                  { icon: <FileText size={16} />, value: counts.published, label: 'Published', bg: 'bg-emerald-900/20 border-emerald-600/20' },
                  { icon: <TrendingUp size={16} />, value: counts.accepted, label: 'Accepted', bg: 'bg-sky-900/20 border-sky-600/20' },
                  { icon: <Layers size={16} />, value: counts.review, label: 'Under Review', bg: 'bg-amber-900/20 border-amber-600/20' },
                  { icon: <Calendar size={16} />, value: counts.planned, label: 'Planned', bg: 'bg-violet-900/20 border-violet-600/20' },
                  { icon: <BookOpen size={16} />, value: counts.total, label: 'Total', bg: 'bg-gold-500/10 border-gold-500/25' },
                ].map(metric => (
                  <div key={metric.label} className={`glass-card border p-3 sm:p-4 flex items-center gap-2 sm:gap-3 ${metric.bg}`}>
                    <div className="text-gold-400 flex-shrink-0" aria-hidden="true">{metric.icon}</div>
                    <div className="min-w-0">
                      <div className="font-display text-xl sm:text-2xl text-parchment-100">{metric.value}</div>
                      <div className="font-mono text-xs text-parchment-300/90 truncate">{metric.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </SectionReveal>

            {/* GOOGLE SCHOLAR */}
            <SectionReveal>
              <a
                href={profile.scholar}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 mb-10 p-4 glass-card border-gold-500/20 hover:border-gold-500/40 transition-all"
              >
                <BookOpen size={15} className="text-gold-400 flex-shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-mono text-xs text-parchment-300/90">Full citation metrics</p>
                  <p className="font-mono text-xs text-gold-400 flex items-center gap-1">
                    Google Scholar Profile <span className="sr-only">(opens in new tab)</span><ExternalLink size={10} aria-hidden="true" />
                  </p>
                </div>
              </a>
            </SectionReveal>

            {/* CHARTS */}
            <SectionReveal>
              <PublicationCharts pubs={allPublications} activeTag={tagFilter} onTagClick={selectTag} />
            </SectionReveal>

            {/* FILTERS */}
            <SectionReveal>
              <div
                className="mb-8 p-4 sm:p-5 glass-card border border-gold-500/10 space-y-4"
                role="search"
                aria-label="Filter publications"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Filter size={13} className="text-gold-400" aria-hidden="true" />
                    <span className="font-mono text-xs text-gold-400 tracking-widest uppercase">
                      Search &amp; Filter
                    </span>
                  </div>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearAll}
                      className="font-mono text-xs text-gold-400 hover:text-gold-300 inline-flex items-center gap-1 min-h-[32px] px-2 border border-gold-500/30 rounded-sm"
                    >
                      <X size={11} aria-hidden="true" /> Clear all
                    </button>
                  )}
                </div>

                {/* KEYWORD SEARCH */}
                <div className="relative">
                  <label htmlFor="pub-search" className="sr-only">Search publications</label>
                  <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-parchment-400" aria-hidden="true" />
                  <input
                    id="pub-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search title, author, venue, or keyword…"
                    className="w-full bg-noir-800/80 border border-parchment-300/15 focus:border-gold-500/60 text-parchment-100 pl-10 pr-4 py-2.5 font-mono text-[16px] sm:text-xs outline-none transition-colors placeholder-parchment-400/50 rounded-sm min-h-[44px]"
                  />
                </div>

                {/* STATUS */}
                <fieldset>
                  <legend className="font-mono text-xs text-parchment-300/80 mb-2">Status</legend>
                  <div className="flex flex-wrap gap-2">
                    {STATUS_FILTERS.map(s => (
                      <button
                        type="button"
                        key={s}
                        onClick={() => selectStatus(s)}
                        aria-pressed={statusFilter === s}
                        aria-label={`Filter by status: ${STATUS_LABELS[s]}`}
                        className={`font-mono text-xs px-3 py-1.5 border rounded-sm transition-all min-h-[36px] ${statusFilter === s
                          ? 'border-gold-500/60 bg-gold-500/15 text-gold-300'
                          : 'border-parchment-300/20 text-parchment-300 hover:border-gold-500/30'
                          }`}
                      >
                        {STATUS_LABELS[s]}
                      </button>
                    ))}
                  </div>
                </fieldset>

                {/* TYPE */}
                <fieldset>
                  <legend className="font-mono text-xs text-parchment-300/80 mb-2">Type</legend>
                  <div className="flex flex-wrap gap-2">
                    {TYPE_FILTERS.map(t => (
                      <button
                        type="button"
                        key={t}
                        onClick={() => selectType(t)}
                        aria-pressed={typeFilter === t}
                        aria-label={`Filter by type: ${TYPE_LABELS[t]}`}
                        className={`font-mono text-xs px-3 py-1.5 border rounded-sm transition-all min-h-[36px] ${typeFilter === t
                          ? 'border-gold-500/60 bg-gold-500/15 text-gold-300'
                          : 'border-parchment-300/20 text-parchment-300 hover:border-gold-500/30'
                          }`}
                      >
                        {TYPE_LABELS[t]}
                      </button>
                    ))}
                  </div>
                </fieldset>

                {/* TOPIC */}
                <fieldset>
                  <legend className="font-mono text-xs text-parchment-300/80 mb-2">
                    Topic
                    {tagFilter && <span className="ml-2 text-gold-400">· {tagFilter}</span>}
                  </legend>
                  <button
                    type="button"
                    onClick={() => setTagsExpanded(!showTags)}
                    aria-expanded={showTags}
                    aria-controls="tag-filter-panel"
                    className="flex items-center gap-2 w-full text-left min-h-[36px]"
                  >
                    <span className="font-mono text-xs text-parchment-300 select-none">
                      {showTags ? 'Hide topics' : 'Show topics'}
                    </span>
                    <span className="ml-auto text-parchment-400">
                      {showTags
                        ? <ChevronUp size={12} aria-hidden="true" />
                        : <ChevronDown size={12} aria-hidden="true" />
                      }
                    </span>
                  </button>

                  <AnimatePresence>
                    {showTags && (
                      <m.div
                        id="tag-filter-panel"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="flex flex-wrap gap-2 mt-3">
                          <button
                            type="button"
                            onClick={() => selectTag(null)}
                            aria-pressed={!tagFilter}
                            className={`font-mono text-xs px-3 py-1 border rounded-sm transition-all min-h-[36px] ${!tagFilter
                              ? 'border-gold-500/60 bg-gold-500/15 text-gold-300'
                              : 'border-parchment-300/20 text-parchment-300 hover:border-gold-500/30'
                              }`}
                          >
                            All
                          </button>
                          {ALL_TAGS.map(tag => (
                            <button
                              type="button"
                              key={tag}
                              onClick={() => selectTag(tag)}
                              aria-pressed={tagFilter === tag}
                              className={`font-mono text-xs px-3 py-1 border rounded-sm transition-all min-h-[36px] ${tagFilter === tag
                                ? 'border-gold-500/60 bg-gold-500/15 text-gold-300'
                                : 'border-parchment-300/20 text-parchment-300 hover:border-gold-500/30'
                                }`}
                            >
                              {tag}
                            </button>
                          ))}
                        </div>
                      </m.div>
                    )}
                  </AnimatePresence>
                </fieldset>
              </div>
            </SectionReveal>

            {/* SECTION HEADING (keeps h1 -> h2 -> h3 document outline valid) + COUNT */}
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
              <h2 className="font-display text-2xl text-parchment-100">Publications</h2>
              <p className="font-mono text-xs text-parchment-300" aria-live="polite" aria-atomic="true">
                Showing <span className="text-gold-400 font-semibold">{filtered.length}</span> of {sourceTotal} {deferredStatus === 'under_review' || deferredStatus === 'planned' ? 'manuscripts' : 'publications'}
              </p>
            </div>

            {/* LIST */}
            {publicationList}

            {filtered.length === 0 && (
              <div className="text-center py-20 text-parchment-300 font-mono text-sm" role="status">
                No publications match the selected filters.
              </div>
            )}

          </div>
        </div>
      </PageTransition>
    </>
  )
}
