import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useRouter } from 'next/router'
import { m, AnimatePresence } from 'framer-motion'
import { Search, FileText, NotebookText, Code2, CornerDownLeft, Compass } from 'lucide-react'
import { useModal } from '../lib/browser'

const KIND_ICONS = { Page: Compass, Paper: FileText, Note: NotebookText, Project: Code2 }
const SUGGESTIONS = ['Agentic AI', 'V&V', 'Prompt injection', 'Federated learning', 'Blockchain']

/* The index (all data files) is a separate chunk, fetched on first open or hover. */
let indexPromise = null
const loadIndex = () => (indexPromise ||= import('../lib/searchIndex'))

function Palette({ onClose }) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [search, setSearch] = useState(null)
  const dialogRef = useRef(null)
  const inputRef = useRef(null)
  const listRef = useRef(null)

  useModal(dialogRef, inputRef, onClose)

  useEffect(() => {
    let live = true
    loadIndex().then(mod => { if (live) setSearch(() => mod.search) })
    return () => { live = false }
  }, [])

  const runQuery = (q) => {
    setQuery(q)
    setActive(0)
  }

  // Derived, so results appear as soon as the index loads even if the visitor typed first.
  const results = useMemo(() => (search && query ? search(query) : []), [search, query])

  const go = (href) => {
    onClose()
    router.push(href)
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(i => Math.min(i + 1, results.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(i => Math.max(i - 1, 0)) }
    else if (e.key === 'Enter' && results[active]) { e.preventDefault(); go(results[active].href) }
  }

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [active])

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 z-[60] flex items-start justify-center p-4 pt-[12vh] bg-noir-900/80 backdrop-blur-md"
      onClick={onClose}
    >
      <m.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search the site"
        initial={{ scale: 0.97, y: -8 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.97, y: -8 }}
        transition={{ duration: 0.15 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl glass-card border border-gold-500/25 shadow-2xl shadow-black/60 overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 border-b border-gold-500/15">
          <Search size={18} className="text-gold-400 flex-shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            enterKeyHint="search"
            value={query}
            onChange={(e) => runQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search papers, notes, projects…"
            aria-label="Search papers, notes, projects and pages"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="palette-results"
            aria-activedescendant={results[active] ? `palette-opt-${active}` : undefined}
            className="flex-1 bg-transparent py-4 text-base text-parchment-100 placeholder:text-parchment-400/70 outline-none focus-visible:outline-none"
          />
          <kbd className="hidden sm:inline font-mono text-xs text-parchment-300 border border-parchment-300/25 px-1.5 py-0.5 rounded">Esc</kbd>
        </div>

        <div className="max-h-[55vh] overflow-y-auto">
          {query && results.length > 0 && (
            <ul id="palette-results" role="listbox" ref={listRef} className="p-2">
              {results.map((r, i) => {
                const Icon = KIND_ICONS[r.kind] || FileText
                const selected = i === active
                return (
                  <li
                    key={`${r.kind}-${r.href}`}
                    id={`palette-opt-${i}`}
                    role="option"
                    aria-selected={selected}
                    onMouseMove={() => setActive(i)}
                    onClick={() => go(r.href)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-sm cursor-pointer ${selected ? 'bg-gold-500/10' : ''}`}
                  >
                    <span className={`w-8 h-8 flex-shrink-0 flex items-center justify-center border ${selected ? 'border-gold-500/40 text-gold-300' : 'border-parchment-300/15 text-parchment-300'}`} aria-hidden="true">
                      <Icon size={15} />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className={`block text-sm truncate ${selected ? 'text-gold-200' : 'text-parchment-100'}`}>{r.title}</span>
                      <span className="block text-xs text-parchment-300 truncate">{r.kind} · {r.sub}</span>
                    </span>
                    {selected && <CornerDownLeft size={14} className="text-gold-400 flex-shrink-0" aria-hidden="true" />}
                  </li>
                )
              })}
            </ul>
          )}

          {query && search && results.length === 0 && (
            <p className="px-5 py-8 text-sm text-parchment-300 text-center">No results for “{query}”.</p>
          )}

          {!query && (
            <div className="px-5 py-5">
              <p className="font-mono text-xs text-gold-400 tracking-widest uppercase mb-3">Try</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => { runQuery(s); inputRef.current?.focus() }}
                    className="text-sm text-parchment-200 px-3 py-1.5 border border-parchment-300/15 hover:border-gold-500/40 hover:text-gold-300 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="hidden sm:flex items-center gap-4 px-4 py-2.5 border-t border-gold-500/10 text-xs text-parchment-300">
          <span><kbd className="font-mono">↑↓</kbd> navigate</span>
          <span><kbd className="font-mono">Enter</kbd> open</span>
          <span><kbd className="font-mono">Esc</kbd> close</span>
        </div>
      </m.div>
    </m.div>
  )
}

/* Navbar trigger + global Ctrl/⌘+K and "/" shortcuts. */
export default function CommandPalette() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen(o => !o)
      } else if (e.key === '/' && !typing) {
        e.preventDefault()
        setOpen(true)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        onMouseEnter={loadIndex}
        onFocus={loadIndex}
        aria-label="Search the site (Ctrl+K)"
        className="flex items-center gap-2 text-parchment-300 hover:text-gold-400 transition-colors min-h-[44px] min-w-[44px] justify-center lg:justify-start lg:min-h-[36px] lg:px-3 lg:border lg:border-parchment-300/20 lg:hover:border-gold-500/40 rounded-sm"
      >
        <Search size={16} aria-hidden="true" />
        <span className="hidden xl:inline text-xs">Search</span>
        <kbd className="hidden lg:inline font-mono text-xs text-parchment-400 border border-parchment-300/20 px-1 rounded">Ctrl K</kbd>
      </button>
      <AnimatePresence>
        {open && <Palette onClose={close} />}
      </AnimatePresence>
    </>
  )
}
