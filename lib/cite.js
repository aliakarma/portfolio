/*
  APA 7 and IEEE reference strings built from a publication record.
  No imports, so it is safe in client bundles and runnable by lib/cite.test.mjs.

  shortcut: the last word of a name is taken as the family name, so multi-word
  surnames ("Abdul Khadar Jilani" is read as family name "Jilani") come out as
  initials. Add a `citeAuthors` override to a record if a co-author needs it.
*/

const SURNAME_PARTICLES = new Set(['al', 'el', 'bin', 'de', 'van', 'von', 'di', 'la', 'le'])

const splitName = (full) => {
  const parts = full.trim().split(/\s+/)
  const familyParts = [parts.pop()]
  while (parts.length > 1 && SURNAME_PARTICLES.has(parts[parts.length - 1].toLowerCase())) {
    familyParts.unshift(parts.pop())
  }
  const family = familyParts.join(' ')
  const initials = parts.map(p => `${p.replace(/\.$/, '')[0].toUpperCase()}.`)
  return { family, initials }
}

const authorsOf = (p) => (p.citeAuthors || p.authorsStr).split(/,\s*/).filter(Boolean).map(splitName)

const doiUrl = (p) => {
  if (!p.doi || p.doiPending) return p.url || ''
  return p.doi.startsWith('http') ? p.doi : `https://doi.org/${p.doi}`
}

const isPending = (p) => p.status === 'under_review' || p.status === 'planned'

const pendingNote = (p) =>
  p.status === 'under_review' ? 'Manuscript under review'
    : p.status === 'planned' ? 'Planned manuscript'
      : p.status === 'accepted' ? 'Accepted for publication'
        : ''

export function formatAPA(p) {
  const names = authorsOf(p).map(a => `${a.family}, ${a.initials.join(' ')}`.trim())
  const authors = names.length === 1 ? names[0]
    : names.length <= 20 ? `${names.slice(0, -1).join(', ')}, & ${names[names.length - 1]}`
      : `${names.slice(0, 19).join(', ')}, . . . ${names[names.length - 1]}`
  const year = isPending(p) ? 'n.d.' : p.status === 'accepted' ? 'in press' : p.year
  const venue = isPending(p) ? pendingNote(p) : p.venue
  const link = doiUrl(p)
  return `${authors} (${year}). ${p.title}. ${venue}.${link ? ` ${link}` : ''}`
}

export function formatIEEE(p) {
  const names = authorsOf(p).map(a => [...a.initials, a.family].join(' '))
  const authors = names.length <= 2 ? names.join(' and ')
    : names.length <= 6 ? `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`
      : `${names[0]} et al.`
  const inVenue = isPending(p) ? pendingNote(p).toLowerCase()
    : p.type === 'conference' ? `in Proc. ${p.venue}`
      : p.type === 'book_chapter' ? `in ${p.venue}`
        : p.venue
  const tail = p.status === 'accepted' ? ', to be published' : ''
  const yearPart = inVenue.includes(String(p.year)) ? '' : `, ${p.year}`
  const doi = p.doi && !p.doiPending ? `, doi: ${p.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, '')}` : ''
  return `${authors}, "${p.title}," ${inVenue}${yearPart}${tail}${doi}.`
}
