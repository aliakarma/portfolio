import { useState } from 'react'
import { STATUS_LABELS } from '../lib/publications'

/*
  Two small charts for the Research page:
  - papers per year, stacked by status (validated with the dataviz palette
    checker on the #16162a card surface: lightness, chroma, CVD, contrast all pass)
  - papers per theme, one series; each bar filters the list below.
*/
const STATUS_ORDER = ['published', 'accepted', 'under_review', 'planned']
// Per-theme values live in styles/globals.css (--chart-*); both sets pass the dataviz palette checker.
const STATUS_COLORS = { published: 'var(--chart-published)', accepted: 'var(--chart-accepted)', under_review: 'var(--chart-review)', planned: 'var(--chart-planned)' }
const TOP_THEMES = 8
const BAR_AREA_PX = 220

export default function PublicationCharts({ pubs, activeTag, onTagClick }) {
  const [hover, setHover] = useState(null) // { year, status }

  const years = [...new Set(pubs.map(p => p.year))].sort()
  const byYear = years.map(year => {
    const counts = Object.fromEntries(STATUS_ORDER.map(s => [s, pubs.filter(p => p.year === year && p.status === s).length]))
    return { year, counts, total: STATUS_ORDER.reduce((n, s) => n + counts[s], 0) }
  })
  const maxYear = Math.max(1, ...byYear.map(y => y.total))

  const tagCounts = {}
  pubs.forEach(p => p.tags.forEach(t => { tagCounts[t] = (tagCounts[t] || 0) + 1 }))
  const themes = Object.entries(tagCounts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, TOP_THEMES)
  const maxTheme = themes[0]?.[1] || 1

  const readout = hover
    ? `${hover.year} · ${STATUS_LABELS[hover.status]}: ${byYear.find(y => y.year === hover.year).counts[hover.status]}`
    : 'Hover or select a bar for details'

  return (
    <div className="grid lg:grid-cols-2 gap-5 mb-10">
      {/* ── Papers per year ── */}
      <figure className="glass-card p-5 sm:p-6 m-0">
        <figcaption className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
          <span className="font-display text-xl text-parchment-100">Papers per year</span>
          <span className="text-xs text-parchment-300 min-h-[1rem]">{readout}</span>
        </figcaption>

        <ul className="flex flex-wrap gap-x-4 gap-y-1 mb-5" aria-label="Legend">
          {STATUS_ORDER.map(s => (
            <li key={s} className="flex items-center gap-1.5 text-xs text-parchment-200">
              <span className="w-2.5 h-2.5 rounded-sm" style={{ background: STATUS_COLORS[s] }} aria-hidden="true" />
              {STATUS_LABELS[s]}
            </li>
          ))}
        </ul>

        <div className="flex items-end justify-around gap-4 border-b border-parchment-300/20 px-2" style={{ height: BAR_AREA_PX + 24 }}>
          {byYear.map(({ year, counts, total }) => {
            const visible = STATUS_ORDER.filter(s => counts[s] > 0)
            return (
              <div key={year} className="flex flex-col items-center gap-1.5 w-14 sm:w-16" onMouseLeave={() => setHover(null)}>
                <span className="text-xs font-semibold text-parchment-100" aria-hidden="true">{total}</span>
                {/* column-reverse: first status sits on the baseline; 2px gaps between segments */}
                <div className="flex flex-col-reverse gap-[2px] w-full" style={{ height: (total / maxYear) * BAR_AREA_PX }}>
                  {visible.map((s, i) => (
                    <button
                      key={s}
                      type="button"
                      onMouseEnter={() => setHover({ year, status: s })}
                      onFocus={() => setHover({ year, status: s })}
                      onBlur={() => setHover(null)}
                      onClick={() => setHover({ year, status: s })}
                      aria-label={`${year} ${STATUS_LABELS[s]}: ${counts[s]} paper${counts[s] === 1 ? '' : 's'}`}
                      className={`w-full border-0 p-0 cursor-pointer transition-opacity ${hover && hover.year === year && hover.status !== s ? 'opacity-50' : ''} ${i === visible.length - 1 ? 'rounded-t' : ''}`}
                      style={{ flexGrow: counts[s], flexBasis: 0, background: STATUS_COLORS[s] }}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
        <div className="flex justify-around gap-4 px-2 mt-2" aria-hidden="true">
          {byYear.map(({ year }) => (
            <span key={year} className="w-14 sm:w-16 text-center text-xs text-parchment-300">{year}</span>
          ))}
        </div>

        {/* Screen-reader view of the same numbers */}
        <table className="sr-only">
          <caption>Papers per year by status</caption>
          <thead>
            <tr><th scope="col">Year</th>{STATUS_ORDER.map(s => <th key={s} scope="col">{STATUS_LABELS[s]}</th>)}<th scope="col">Total</th></tr>
          </thead>
          <tbody>
            {byYear.map(({ year, counts, total }) => (
              <tr key={year}><th scope="row">{year}</th>{STATUS_ORDER.map(s => <td key={s}>{counts[s]}</td>)}<td>{total}</td></tr>
            ))}
          </tbody>
        </table>
      </figure>

      {/* ── Papers per theme ── */}
      <figure className="glass-card p-5 sm:p-6 m-0">
        <figcaption className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <span className="font-display text-xl text-parchment-100">Top research themes</span>
          <span className="text-xs text-parchment-300">Select a theme to filter</span>
        </figcaption>
        <ul className="space-y-1.5">
          {themes.map(([tag, n]) => {
            const active = tag === activeTag
            return (
              <li key={tag}>
                <button
                  type="button"
                  onClick={() => onTagClick(tag)}
                  aria-pressed={active}
                  className={`group w-full grid grid-cols-[9.5rem_1fr_2rem] items-center gap-3 py-1 px-1.5 -mx-1.5 rounded-sm text-left transition-colors ${active ? 'bg-gold-500/10' : 'hover:bg-white/[0.03]'}`}
                >
                  <span title={tag} className={`text-sm truncate ${active ? 'text-gold-300 font-semibold' : 'text-parchment-200 group-hover:text-parchment-100'}`}>{tag}</span>
                  <span className="h-2.5 bg-parchment-300/10 rounded-r overflow-hidden" aria-hidden="true">
                    <span
                      className={`block h-full rounded-r transition-colors ${active ? 'bg-gold-400' : 'bg-gold-500/70 group-hover:bg-gold-400'}`}
                      style={{ width: `${(n / maxTheme) * 100}%` }}
                    />
                  </span>
                  <span className="text-sm text-parchment-200 text-right tabular-nums">{n}<span className="sr-only"> papers</span></span>
                </button>
              </li>
            )
          })}
        </ul>
      </figure>
    </div>
  )
}
