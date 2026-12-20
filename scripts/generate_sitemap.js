/*
  Generates public/sitemap.xml and public/llms.txt at build time from data/
  so route counts, venue lists, and <lastmod> never drift out of sync with the
  site content. Runs automatically via the `build` script in package.json.
*/
const fs = require('fs')
const path = require('path')
const { ROOT, loadDataExports } = require('./loadData')

const SITE_URL = 'https://aliakarma.codes'

const ROUTE_META = {
  '/':          { changefreq: 'daily',  priority: '1.0' },
  '/research/': { changefreq: 'weekly', priority: '0.95' },
  '/projects/': { changefreq: 'weekly', priority: '0.90' },
  '/blog/':     { changefreq: 'weekly', priority: '0.90' },
  '/news/':     { changefreq: 'weekly', priority: '0.85' },
  '/about/':    { changefreq: 'weekly', priority: '0.85' },
  '/contact/':  { changefreq: 'weekly', priority: '0.80' },
}

const MONTHS = {
  january: '01', february: '02', march: '03', april: '04', may: '05', june: '06',
  july: '07', august: '08', september: '09', october: '10', november: '11', december: '12',
}

function toIsoDate(str) {
  if (!str) return ''
  const s = String(str).trim()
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
  return ''
}

const scholarData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'scholar.json'), 'utf8'))
const { PAGES } = loadDataExports('data/nav.js')
const { profile } = loadDataExports('data/profile.js', { scholarData })
const { publications } = loadDataExports('data/publications.js')
const { underReviewPublications } = loadDataExports('data/underReview.js')
const { projects } = loadDataExports('data/projects.js')
const { blogPosts } = loadDataExports('data/blog.js')
const { newsEvents } = loadDataExports('data/news.js')
// Same slug rules as the site (lib/slug.js), so sitemap URLs match /research/<slug>/ pages.
const { paperSlug } = loadDataExports('lib/slug.js')

const allDates = [
  ...publications.map(p => toIsoDate(p.date)),
  ...underReviewPublications.map(p => toIsoDate(p.date)),
  ...blogPosts.map(b => toIsoDate(b.date)),
  ...newsEvents.map(n => toIsoDate(n.date)),
  toIsoDate(scholarData.lastUpdated),
].filter(Boolean).sort()

const lastmod = allDates.at(-1) || new Date().toISOString().slice(0, 10)
const EXCLUDED_REVIEW_VENUES_RE = /\b(AAAI|ICLR|ICML|AAMAS)\b/i
const underReviewCount = underReviewPublications.filter(p => p.status === 'under_review').length
const plannedCount = underReviewPublications.filter(p => p.status === 'planned').length

const routes = [
  ...PAGES.map(p => ({
    path: p.href,
    lastmod,
    changefreq: ROUTE_META[p.href]?.changefreq || 'weekly',
    priority: ROUTE_META[p.href]?.priority || '0.80',
  })),
  { path: '/demos/vnvspec/', lastmod, changefreq: 'monthly', priority: '0.80' },
  ...[...publications, ...underReviewPublications]
    .filter(p => !(p.status === 'planned' || (p.status === 'under_review' && (p.hideFromNews || EXCLUDED_REVIEW_VENUES_RE.test(`${p.venue || ''} ${p.venueShort || ''}`)))))
    .map(p => ({
      path: `/research/${paperSlug(p)}/`,
      lastmod: toIsoDate(p.date) || lastmod,
      changefreq: 'monthly',
      priority: p.status === 'under_review' ? '0.60' : '0.75',
    })),
]

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(r => `  <url>
    <loc>${SITE_URL}${r.path}</loc>
    <lastmod>${r.lastmod}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`).join('\n')}
</urlset>
`

fs.writeFileSync(path.join(ROOT, 'public', 'sitemap.xml'), sitemapXml)
console.log(`sitemap.xml written (${routes.length} routes, lastmod ${lastmod})`)

const confirmedVenues = [...new Set(publications.map(p => p.venueShort))].join(', ')
const llmsTxt = `# ${profile.name} — ${profile.headline}

> Official website and academic portfolio: ${SITE_URL}/

${profile.name} is an ${profile.title} at the ${profile.institution} and Research Intern at the AI V&V Lab, KFUPM. ${profile.researchVisionLead}

## Core Sections & Canonical URLs

- **Home**: [${SITE_URL}/](${SITE_URL}/) — Research vision, core thesis, live Scholar metrics (${scholarData.citations} citations, h-index ${scholarData.hIndex}), and interactive research knowledge graph.
- **About**: [${SITE_URL}/about/](${SITE_URL}/about/) — Academic biography, education (${profile.degree}), research experience at KFUPM and Islamic University of Madinah, KSCDR funding, technical skills, and awards.
- **Research Archive**: [${SITE_URL}/research/](${SITE_URL}/research/) — Archive of ${publications.length} peer-reviewed/accepted publications, ${underReviewCount} manuscripts under review${plannedCount ? `, and ${plannedCount} planned` : ''} across ${confirmedVenues}, with abstracts, DOIs, BibTeX, code, datasets, and PDFs.
- **Research Systems & Projects**: [${SITE_URL}/projects/](${SITE_URL}/projects/) — ${projects.length} open-source research systems implementing verifiable agentic AI, runtime assurance, zero-trust authorization, and federated learning defenses.
- **Research Notes**: [${SITE_URL}/blog/](${SITE_URL}/blog/) — ${blogPosts.length} plain-language research summaries covering key contributions, practical implications, and graphical abstracts.
- **VNVSpec Walkthrough**: [${SITE_URL}/demos/vnvspec/](${SITE_URL}/demos/vnvspec/) — Interactive walkthrough showing requirement quality checks, module decomposition, and traceable test-to-verdict compilation.
- **News Feed**: [${SITE_URL}/news/](${SITE_URL}/news/) — Chronological timeline of publications, preprints, awards, grants, and research milestones.
- **Contact**: [${SITE_URL}/contact/](${SITE_URL}/contact/) — Collaboration inquiries, graduate research opportunities, and academic contact details.

## External Profiles

- Google Scholar: ${profile.scholar}
- GitHub: ${profile.github}
- LinkedIn: ${profile.linkedin}
- ORCID: ${profile.orcid}
`

fs.writeFileSync(path.join(ROOT, 'public', 'llms.txt'), llmsTxt)
console.log(`llms.txt written (${publications.length} pubs, ${underReviewCount} under review, ${plannedCount} planned, ${projects.length} projects, ${blogPosts.length} notes)`)
