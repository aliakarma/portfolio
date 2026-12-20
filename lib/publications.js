/*
  Helpers on publication records. Safe to import from client components: it
  pulls in only the publication data and the profile. Anything that needs the
  other data files (notes, projects, news) belongs in lib/content.js.
*/
import { profile } from '../data/profile'
import { publications } from '../data/publications'
import { underReviewPublications } from '../data/underReview'
import { paperSlug } from './slug'

export { publications, underReviewPublications }
export const allPublications = [...publications, ...underReviewPublications]

export const STATUS_LABELS = { published: 'Published', accepted: 'Accepted', under_review: 'Under Review', planned: 'Planned' }
export const TYPE_LABELS = { conference: 'Conference', journal: 'Journal', book_chapter: 'Book Chapter', preprint: 'Preprint' }

const MONTHS = {
  january: '01', february: '02', march: '03', april: '04', may: '05', june: '06',
  july: '07', august: '08', september: '09', october: '10', november: '11', december: '12',
}

/* Dates are written "Month D, YYYY" (or "Month YYYY"); this parses them without UTC timezone drift. */
export const toIsoDate = (dateStr) => {
  if (!dateStr) return ''
  const s = String(dateStr).trim()
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10)
  const full = s.match(/^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/)
  if (full) {
    const m = MONTHS[full[1].toLowerCase()]
    if (m) return `${full[3]}-${m}-${full[2].padStart(2, '0')}`
  }
  const monthYear = s.match(/^([A-Za-z]+)\s+(\d{4})$/)
  if (monthYear) {
    const m = MONTHS[monthYear[1].toLowerCase()]
    if (m) return `${monthYear[2]}-${m}-01`
  }
  const parsed = new Date(s)
  return Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString().slice(0, 10)
}

export const pubTime = (p) => {
  const iso = toIsoDate(p.date)
  return iso ? Date.parse(`${iso}T00:00:00Z`) : 0
}
export const byNewest = (a, b) => pubTime(b) - pubTime(a) || b.id - a.id

/* "Published · PLoS One", "Under Review · IEEE T-ASE": one format everywhere. */
export const statusLabel = (p) => `${STATUS_LABELS[p.status]} · ${p.venueShort}`

/* First author by author order, or flagged `coFirstAuthor` for equal contribution. */
export const isFirstAuthor = (p) => p.authorsStr.startsWith(profile.name) || p.coFirstAuthor === true

/* Stable anchors so other pages can link straight to a paper or a note.
   Every paper has its own page at /research/<slug>/ (pages/research/[slug].js). */
const slugById = new Map(allPublications.map(p => [p.id, paperSlug(p)]))
export { paperSlug }
export const pubAnchor = (id) => `pub-${id}`
export const pubHref = (id) => (slugById.has(id) ? `/research/${slugById.get(id)}/` : `/research/#pub-${id}`)
export const findBySlug = (slug) => allPublications.find(p => slugById.get(p.id) === slug) ?? null
export const noteHref = (id) => `/blog/#note-${id}`
