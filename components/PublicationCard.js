import { useState, useRef } from 'react'
import Link from 'next/link'
import { m, AnimatePresence } from 'framer-motion'
import {
  ChevronDown, ChevronUp, ExternalLink, BookOpen,
  Code2, Database, FileText, Copy, Check, X, Image as ImageIcon, NotebookText, Terminal, Quote
} from 'lucide-react'
import { formatAPA, formatIEEE } from '../lib/cite'

import AuthorHighlight from './AuthorHighlight'
import { fullSizeUrl } from './GraphicalAbstract'
import { tagClass } from '../data/tags'
import { statusLabel, TYPE_LABELS, pubAnchor, pubHref, noteHref } from '../lib/publications'
import { useModal, copyText } from '../lib/browser'

export const STATUS_STYLES = {
  published: 'bg-emerald-900/40 text-emerald-300 border-emerald-600/30',
  accepted: 'bg-sky-900/40 text-sky-300 border-sky-600/30',
  under_review: 'bg-amber-900/40 text-amber-300 border-amber-600/30',
  planned: 'bg-violet-900/40 text-violet-300 border-violet-600/30',
}

/* ─── Cite Modal: APA / IEEE / BibTeX ─── */
const CITE_FORMATS = [
  { id: 'apa', label: 'APA', get: formatAPA },
  { id: 'ieee', label: 'IEEE', get: formatIEEE },
  { id: 'bibtex', label: 'BibTeX', get: p => p.bibtex },
]

export function CiteModal({ pub, onClose }) {
  const [copied, setCopied] = useState(false)
  const [format, setFormat] = useState('apa')
  const dialogRef = useRef(null)
  const closeRef = useRef(null)

  const tabRefs = useRef([])

  useModal(dialogRef, closeRef, onClose)

  const formats = CITE_FORMATS.filter(f => f.get(pub))
  const active = formats.find(f => f.id === format) || formats[0]
  const activeIdx = formats.findIndex(f => f.id === active.id)
  const text = active.get(pub)

  const onTabKeyDown = (e) => {
    let nextIdx = null
    if (e.key === 'ArrowRight') nextIdx = (activeIdx + 1) % formats.length
    else if (e.key === 'ArrowLeft') nextIdx = (activeIdx - 1 + formats.length) % formats.length
    else if (e.key === 'Home') nextIdx = 0
    else if (e.key === 'End') nextIdx = formats.length - 1
    if (nextIdx === null) return
    e.preventDefault()
    setFormat(formats[nextIdx].id)
    setCopied(false)
    tabRefs.current[nextIdx]?.focus()
  }

  const handleCopy = async () => {
    if (await copyText(text)) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <m.div
      role="dialog"
      aria-modal="true"
      aria-label="Cite this paper"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-noir-900/85 backdrop-blur-md"
      onClick={onClose}
    >
      <m.div
        ref={dialogRef}
        initial={{ scale: 0.95, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 10 }}
        transition={{ duration: 0.15 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-card border border-gold-500/25 w-full max-w-2xl p-4 sm:p-6 relative"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close citation dialog"
          className="sticky top-0 float-right text-parchment-200 hover:text-parchment-100 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center bg-noir-800/80 rounded-full"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2 mb-4 pr-10">
          <BookOpen size={14} className="text-gold-400" aria-hidden="true" />
          <span className="font-mono text-xs text-gold-400 tracking-widest uppercase">
            Cite this paper
          </span>
        </div>

        <div role="tablist" aria-label="Citation format" className="flex gap-1 mb-3 border-b border-gold-500/15">
          {formats.map((f, i) => {
            const selected = f.id === active.id
            return (
              <button
                key={f.id}
                ref={el => { tabRefs.current[i] = el }}
                id={`cite-tab-${f.id}`}
                type="button"
                role="tab"
                tabIndex={selected ? 0 : -1}
                aria-selected={selected}
                aria-controls="cite-tabpanel"
                onClick={() => { setFormat(f.id); setCopied(false) }}
                onKeyDown={onTabKeyDown}
                className={`px-4 py-2 min-h-[40px] text-sm font-semibold -mb-px border-b-2 transition-colors ${selected
                  ? 'border-gold-400 text-gold-300'
                  : 'border-transparent text-parchment-300 hover:text-parchment-100'
                  }`}
              >
                {f.label}
              </button>
            )
          })}
        </div>

        <pre
          id="cite-tabpanel"
          role="tabpanel"
          aria-labelledby={`cite-tab-${active.id}`}
          tabIndex={0}
          className={`bg-noir-900/80 border border-noir-500 rounded-sm p-3 sm:p-4 text-parchment-200 overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-[55vh] overflow-y-auto ${active.id === 'bibtex'
            ? 'font-mono text-xs break-all sm:break-normal'
            : 'font-body text-sm'
            }`}
        >
          {text}
        </pre>

        <button
          type="button"
          onClick={handleCopy}
          className={`mt-4 flex items-center justify-center sm:justify-start gap-2 w-full sm:w-auto font-mono text-xs px-4 py-2.5 border transition min-h-[44px] ${copied
            ? 'border-emerald-500/50 text-emerald-400 bg-emerald-900/20'
            : 'border-gold-500/40 text-gold-400 hover:bg-gold-500/10'
            }`}
        >
          {copied
            ? <><Check size={12} aria-hidden="true" /> Copied!</>
            : <><Copy size={12} aria-hidden="true" /> Copy {active.label}</>
          }
        </button>
      </m.div>
    </m.div>
  )
}

/* ─── External + note links for a paper: shared by the card and the paper page ─── */
const NOTE_LINK_CLASS = 'flex items-center gap-1.5 text-xs font-mono text-gold-400 hover:text-gold-300 min-h-[44px] sm:min-h-[36px] px-2 sm:px-1.5'

export function PaperLinks({ pub, noteId = null, linkClass, noteClass = NOTE_LINK_CLASS }) {
  return (
    <>
      {pub.doi && !pub.doiPending && (
        <a
          href={pub.doi}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View DOI for ${pub.title} (opens in new tab)`}
          className={linkClass}
        >
          <ExternalLink size={11} aria-hidden="true" /> DOI
        </a>
      )}

      {pub.url && (
        <a
          href={pub.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View publisher page for ${pub.title} (opens in new tab)`}
          className={linkClass}
        >
          <ExternalLink size={11} aria-hidden="true" /> Publisher
        </a>
      )}

      {pub.pdf && (
        <a
          href={pub.pdf}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Download PDF for ${pub.title} (opens in new tab)`}
          className={linkClass}
        >
          <FileText size={11} aria-hidden="true" /> PDF
        </a>
      )}

      {pub.code && (
        <a
          href={pub.code}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View code repository for ${pub.title} (opens in new tab)`}
          className={linkClass}
        >
          <Code2 size={11} aria-hidden="true" /> Code
        </a>
      )}

      {pub.dataset && (
        <a
          href={pub.dataset}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View dataset for ${pub.title} (opens in new tab)`}
          className={linkClass}
        >
          <Database size={11} aria-hidden="true" /> Dataset
        </a>
      )}

      {pub.notebook && (
        <a
          href={pub.notebook}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open interactive Colab notebook for ${pub.title} (opens in new tab)`}
          className={linkClass}
        >
          <Terminal size={11} aria-hidden="true" /> Notebook
        </a>
      )}

      {pub.graphicalAbstract && (
        <a
          href={fullSizeUrl(pub.graphicalAbstract)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View Graphical Abstract for ${pub.title} (opens in new tab)`}
          className={linkClass}
        >
          <ImageIcon size={11} aria-hidden="true" /> Graphical Abstract
        </a>
      )}

      {noteId != null && (
        <Link
          href={noteHref(noteId)}
          aria-label={`Read the plain-language research note for ${pub.title}`}
          className={noteClass}
        >
          <NotebookText size={11} aria-hidden="true" /> Research Note
        </Link>
      )}
    </>
  )
}

/* ─── Publication Card ─── */
export default function PublicationCard({ pub, index = 0, noteId = null, onTagClick = null, activeTag = null }) {
  const [expanded, setExpanded] = useState(false)
  const [showBib, setShowBib] = useState(false)

  const actionLinkClass =
    'flex items-center gap-1.5 text-xs font-mono text-parchment-300/90 hover:text-gold-400 transition-colors min-h-[44px] sm:min-h-[36px] px-2 sm:px-1.5'

  return (
    <>
      <m.article
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: Math.min(index, 6) * 0.03 }}
        id={pubAnchor(pub.id)}
        className="pub-card-accent glass-card pl-3 sm:pl-7 scroll-mt-28"
      >
        <div className="p-3 sm:p-5">

          {/* TOP SECTION */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-start gap-3 mb-3">

            {/* LEFT CONTENT */}
            <div className="w-full sm:flex-1 sm:min-w-0">

              {/* TYPE + VENUE */}
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="font-mono text-xs text-parchment-300/80 border border-parchment-400/25 px-1.5 py-0.5 rounded-sm">
                  {TYPE_LABELS[pub.type] || pub.type}
                </span>
                {pub.coFirstAuthor && (
                  <span className="font-mono text-xs px-1.5 py-0.5 border rounded-sm border-gold-500/40 text-gold-300 bg-gold-500/10">
                    Co-first author
                  </span>
                )}
                <span className="font-mono text-xs text-parchment-300/80">
                  {pub.venueShort} · {pub.date || pub.year}
                </span>
              </div>

              {/* TITLE */}
              <h3 className="font-display text-lg sm:text-xl leading-snug text-parchment-100 mb-1.5">
                <Link href={pubHref(pub.id)} className="hover:text-gold-300 transition-colors">
                  {pub.title}
                </Link>
              </h3>

              {/* AUTHORS */}
              <p className="font-mono text-xs text-parchment-300/90 mb-3 leading-relaxed">
                <AuthorHighlight authors={pub.authorsStr} />
              </p>

              {/* TAGS */}
              <div className="flex flex-wrap gap-1.5">
                {pub.tags.map(tag =>
                  onTagClick ? (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => onTagClick(tag)}
                      aria-pressed={activeTag === tag}
                      aria-label={`Filter publications by topic ${tag}`}
                      className={`font-mono text-xs px-2 py-0.5 border rounded-sm transition-all cursor-pointer ${activeTag === tag
                        ? 'border-gold-400 bg-gold-500/20 text-gold-200'
                        : `${tagClass(tag)} hover:brightness-125`
                        }`}
                    >
                      {tag}
                    </button>
                  ) : (
                    <span
                      key={tag}
                      className={`font-mono text-xs px-2 py-0.5 border rounded-sm ${tagClass(tag)}`}
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </div>

            {/* STATUS BADGE */}
            <span className={`w-full sm:w-auto self-start font-mono text-xs px-2.5 py-1 border rounded-sm break-words ${STATUS_STYLES[pub.status]}`}>
              {statusLabel(pub)}
            </span>

          </div>

          {/* ACTION BAR */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-4 pt-3 border-t border-noir-600/60">

            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              aria-expanded={expanded}
              aria-controls={`abstract-${pub.id}`}
              aria-label={expanded ? 'Collapse abstract' : 'Expand abstract'}
              className={actionLinkClass}
            >
              {expanded
                ? <ChevronUp size={11} aria-hidden="true" />
                : <ChevronDown size={11} aria-hidden="true" />
              }
              Abstract
            </button>

            <button
              type="button"
              onClick={() => setShowBib(true)}
              aria-label="Cite this paper (APA, IEEE, BibTeX)"
              className={actionLinkClass}
            >
              <Quote size={11} aria-hidden="true" /> Cite
            </button>

            <PaperLinks pub={pub} noteId={noteId} linkClass={actionLinkClass} />

          </div>

          {/* EXPANDED ABSTRACT */}
          <AnimatePresence>
            {expanded && (
              <m.div
                id={`abstract-${pub.id}`}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="mt-4 pt-4 border-t border-gold-500/10">
                  <p className="font-mono text-xs text-gold-400/80 tracking-widest uppercase mb-2">
                    Abstract
                  </p>
                  <p className="font-body text-sm text-parchment-200 leading-relaxed">
                    {pub.abstract}
                  </p>
                </div>
              </m.div>
            )}
          </AnimatePresence>

        </div>
      </m.article>

      <AnimatePresence>
        {showBib && (
          <CiteModal pub={pub} onClose={() => setShowBib(false)} />
        )}
      </AnimatePresence>
    </>
  )
}
