import { useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight, Quote, CalendarDays, BookOpen, PlayCircle } from 'lucide-react'
import Meta from '../../components/Meta'
import PageTransition from '../../components/PageTransition'
import AuthorHighlight from '../../components/AuthorHighlight'
import GraphicalAbstract from '../../components/GraphicalAbstract'
import { CiteModal, PaperLinks, STATUS_STYLES } from '../../components/PublicationCard'
import { tagClass } from '../../data/tags'
import { SITE_URL } from '../../data/site'
import { jsonLd } from '../../lib/jsonld'
import {
  allPublications, byNewest, paperSlug, findBySlug, pubHref, statusLabel, toIsoDate, TYPE_LABELS,
} from '../../lib/publications'
import { siteCounts, noteIdsByPaper } from '../../lib/content'

export async function getStaticPaths() {
  return { paths: allPublications.map(p => ({ params: { slug: paperSlug(p) } })), fallback: false }
}

const RELATED_COUNT = 3

export async function getStaticProps({ params }) {
  const pub = findBySlug(params.slug)
  // Related: most shared tags, then newest.
  const related = allPublications
    .filter(p => p.id !== pub.id)
    .map(p => ({ p, shared: p.tags.filter(t => pub.tags.includes(t)).length }))
    .filter(r => r.shared > 0)
    .sort((a, b) => b.shared - a.shared || byNewest(a.p, b.p))
    .slice(0, RELATED_COUNT)
    .map(({ p }) => ({ id: p.id, title: p.title, label: statusLabel(p), href: pubHref(p.id) }))

  return {
    props: {
      pub,
      slug: params.slug,
      noteId: noteIdsByPaper()[pub.id] ?? null,
      related,
      counts: siteCounts(),
    },
  }
}

const firstSentences = (text, max = 300) => {
  const s = String(text)
  if (s.length <= max) return s
  const cut = s.slice(0, max)
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`
}

/* Google Scholar inclusion tags (https://scholar.google.com/intl/en/scholar/inclusion.html).
   Only for peer-reviewed or accepted work: manuscripts under review are not indexed as publications. */
function ScholarMeta({ pub, url }) {
  if (pub.status === 'under_review' || pub.status === 'planned') return null
  const iso = toIsoDate(pub.date)
  const venueKey = pub.type === 'journal' ? 'citation_journal_title'
    : pub.type === 'book_chapter' ? 'citation_inbook_title'
      : 'citation_conference_title'
  const doi = pub.doi && !pub.doiPending ? pub.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, '') : null
  return (
    <Head>
      <meta name="citation_title" content={pub.title} />
      {pub.authorsStr.split(/,\s*/).map(a => <meta key={a} name="citation_author" content={a} />)}
      {iso && <meta name="citation_publication_date" content={iso.replace(/-/g, '/')} />}
      <meta name={venueKey} content={pub.venue} />
      {doi && <meta name="citation_doi" content={doi} />}
      {pub.pdf && <meta name="citation_pdf_url" content={pub.pdf} />}
      <meta name="citation_abstract_html_url" content={url} />
    </Head>
  )
}

export default function PaperPage({ pub, slug, noteId, related }) {
  const [showCite, setShowCite] = useState(false)
  const url = `${SITE_URL}/research/${slug}/`

  const article = pub.status !== 'under_review' && pub.status !== 'planned' ? {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: pub.title,
    author: pub.authorsStr.split(/,\s*/).map(name => ({ '@type': 'Person', name })),
    datePublished: toIsoDate(pub.date) || undefined,
    abstract: pub.abstract,
    keywords: pub.tags.join(', '),
    isPartOf: {
      '@type': pub.type === 'journal' ? 'Periodical' : pub.type === 'book_chapter' ? 'Book' : 'Event',
      name: pub.venue,
    },
    url,
    ...(pub.doi && !pub.doiPending ? { sameAs: pub.doi } : {}),
  } : null

  const linkClass = 'flex items-center gap-1.5 text-sm text-parchment-200 hover:text-gold-300 border border-parchment-300/15 hover:border-gold-500/40 px-3 py-2 min-h-[40px] transition-colors'

  return (
    <>
      <Meta
        title={pub.title}
        description={firstSentences(pub.abstract, 160)}
        image={`${SITE_URL}/og/papers/${slug}.png`}
        type="article"
      />
      <ScholarMeta pub={pub} url={url} />
      {article && (
        <Head>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(article) }} />
        </Head>
      )}

      <PageTransition>
        <article className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 pt-28 sm:pt-32 pb-16">
          <Link
            href="/research/"
            className="inline-flex items-center gap-1.5 text-sm text-gold-400 hover:text-gold-300 mb-8 min-h-[44px]"
          >
            <ArrowLeft size={14} aria-hidden="true" /> All publications
          </Link>

          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className={`font-mono text-xs px-2.5 py-1 border rounded-sm ${STATUS_STYLES[pub.status]}`}>
              {statusLabel(pub)}
            </span>
            <span className="font-mono text-xs text-parchment-300 border border-parchment-400/25 px-2 py-1 rounded-sm">
              {TYPE_LABELS[pub.type] || pub.type}
            </span>
            {pub.coFirstAuthor && (
              <span className="font-mono text-xs px-2 py-1 border rounded-sm border-gold-500/40 text-gold-300 bg-gold-500/10">
                Co-first author
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-sm text-parchment-300">
              <CalendarDays size={13} aria-hidden="true" /> {pub.date}
            </span>
          </div>

          <h1 className="font-display text-parchment-100 leading-tight mb-4" style={{ fontSize: 'clamp(1.9rem, 4.2vw, 2.9rem)' }}>
            {pub.title}
          </h1>

          <p className="text-[15px] text-parchment-300 leading-relaxed mb-2">
            <AuthorHighlight authors={pub.authorsStr} />
          </p>
          <p className="inline-flex items-center gap-1.5 text-[15px] text-parchment-200 mb-6">
            <BookOpen size={14} className="text-gold-400" aria-hidden="true" /> {pub.venue}
          </p>

          <div className="flex flex-wrap gap-1.5 mb-8">
            {pub.tags.map(tag => (
              <Link
                key={tag}
                href={`/research/?tag=${encodeURIComponent(tag)}`}
                className={`font-mono text-xs px-2 py-0.5 border rounded-sm hover:brightness-125 ${tagClass(tag)}`}
              >
                {tag}
              </Link>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 mb-10">
            <button
              type="button"
              onClick={() => setShowCite(true)}
              className="flex items-center gap-1.5 text-sm font-semibold bg-gold-500 text-noir-900 hover:bg-gold-400 px-4 py-2 min-h-[40px] transition-colors"
            >
              <Quote size={14} aria-hidden="true" /> Cite
            </button>
            <PaperLinks pub={pub} noteId={noteId} linkClass={linkClass} noteClass={linkClass} />
          </div>

          {pub.walkthrough && (
            <Link
              href={pub.walkthrough}
              className="glass-card group flex items-center gap-4 p-5 mb-10 border-gold-500/30 hover:border-gold-500/60"
            >
              <PlayCircle size={28} className="text-gold-400 flex-shrink-0" aria-hidden="true" />
              <span className="flex-1">
                <span className="block font-display text-xl text-parchment-100 group-hover:text-gold-300">Try the interactive walkthrough</span>
                <span className="block text-sm text-parchment-300">Follow one requirement to a verdict, then break a test and watch the evidence change.</span>
              </span>
              <ArrowRight size={18} className="text-gold-400 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </Link>
          )}

          <section aria-labelledby="abstract-heading" className="glass-card p-6 sm:p-8 mb-10">
            <h2 id="abstract-heading" className="font-mono text-xs text-gold-400 tracking-widest uppercase mb-4">Abstract</h2>
            <p className="text-base sm:text-[17px] text-parchment-200 leading-[1.8]">{pub.abstract}</p>
          </section>

          {pub.graphicalAbstract && (
            <section aria-labelledby="ga-heading" className="mb-10">
              <h2 id="ga-heading" className="font-mono text-xs text-gold-400 tracking-widest uppercase mb-4">Graphical abstract</h2>
              <div className="glass-card p-3">
                <GraphicalAbstract slug={pub.graphicalAbstract} title={pub.title} className="w-full h-auto" />
              </div>
            </section>
          )}

          {related.length > 0 && (
            <section aria-labelledby="related-heading">
              <h2 id="related-heading" className="font-display text-2xl text-parchment-100 mb-4">Related papers</h2>
              <ul className="space-y-3">
                {related.map(r => (
                  <li key={r.id}>
                    <Link href={r.href} className="glass-card group flex items-center justify-between gap-4 p-4 hover:border-gold-500/40">
                      <span>
                        <span className="block font-display text-lg text-parchment-100 group-hover:text-gold-300 leading-snug">{r.title}</span>
                        <span className="block text-xs text-parchment-300 mt-1">{r.label}</span>
                      </span>
                      <ArrowRight size={16} className="text-gold-400 flex-shrink-0 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>
      </PageTransition>

      <AnimatePresence>
        {showCite && <CiteModal pub={pub} onClose={() => setShowCite(false)} />}
      </AnimatePresence>
    </>
  )
}
