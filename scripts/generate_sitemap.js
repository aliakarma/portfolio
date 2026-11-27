/*
  Generates public/sitemap.xml and public/llms.txt at build time from data/
  so route counts, venue lists, and <lastmod> never drift out of sync with the
  site content. Runs automatically via the `build` script in package.json.
*/
const fs = require('fs')
const path = require('path')
const vm = require('vm')

const ROOT = path.join(__dirname, '..')
const SITE_URL = 'https://aliakarma.codes'

function loadDataExports(relPath, extraGlobals = {}) {
  const fullPath = path.join(ROOT, relPath)
  const raw = fs.readFileSync(fullPath, 'utf8')
    .replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"]\s*;?\s*$/gm, '')
    .replace(/export\s+const\s+/g, 'const ')
    .replace(/export\s+default\s+/g, 'const _default = ')
  const names = [...raw.matchAll(/(?:^|\n)const\s+(\w+)\s*=/g)].map(m => m[1])
  const mod = { exports: {} }
  vm.runInNewContext(`${raw}\nmodule.exports = { ${names.join(', ')} };`, {
    module: mod,
    exports: mod.exports,
    ...extraGlobals,
  })
  return mod.exports
}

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

const allDates = [
  ...publications.map(p => toIsoDate(p.date)),
  ...underReviewPublications.map(p => toIsoDate(p.date)),
  ...blogPosts.map(b => toIsoDate(b.date)),
  ...newsEvents.map(n => toIsoDate(n.date)),
  toIsoDate(scholarData.lastUpdated),
].filter(Boolean).sort()

const lastmod = allDates.at(-1) || new Date().toISOString().slice(0, 10)

const routes = PAGES.map(p => ({
  path: p.href,
  changefreq: ROUTE_META[p.href]?.changefreq || 'weekly',
  priority: ROUTE_META[p.href]?.priority || '0.80',
}))

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(r => `  <url>
    <loc>${SITE_URL}${r.path}</loc>
    <lastmod>${lastmod}</lastmod>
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

${profile.name} is an ${profile.title} at the ${profile.institution} and Research Intern at the AI V&V Lab, KFUPM. ${profile.thesis}

## Core Sections & Canonical URLs

- **Home**: [${SITE_URL}/](${SITE_URL}/) — Research vision, core thesis, live Scholar metrics (${scholarData.citations} citations, h-index ${scholarData.hIndex}), and interactive research knowledge graph.
- **About**: [${SITE_URL}/about/](${SITE_URL}/about/) — Academic biography, education (${profile.degree}), research experience at KFUPM and Islamic University of Madinah, KSCDR funding, technical skills, and awards.
- **Research Archive**: [${SITE_URL}/research/](${SITE_URL}/research/) — Archive of ${publications.length} peer-reviewed/accepted publications and ${underReviewPublications.length} manuscripts under review across ${confirmedVenues}, with abstracts, DOIs, BibTeX, code, datasets, and PDFs.
- **Research Systems & Projects**: [${SITE_URL}/projects/](${SITE_URL}/projects/) — ${projects.length} open-source research systems implementing verifiable agentic AI, runtime assurance, zero-trust authorization, and federated learning defenses.
- **Research Notes**: [${SITE_URL}/blog/](${SITE_URL}/blog/) — ${blogPosts.length} plain-language research summaries covering key contributions, practical implications, and graphical abstracts.
- **News Feed**: [${SITE_URL}/news/](${SITE_URL}/news/) — Chronological timeline of publications, preprints, awards, grants, and research milestones.
- **Contact**: [${SITE_URL}/contact/](${SITE_URL}/contact/) — Collaboration inquiries, graduate research opportunities, and academic contact details.

## External Profiles

- Google Scholar: ${profile.scholar}
- GitHub: ${profile.github}
- LinkedIn: ${profile.linkedin}
- ORCID: ${profile.orcid}
`

fs.writeFileSync(path.join(ROOT, 'public', 'llms.txt'), llmsTxt)
console.log(`llms.txt written (${publications.length} pubs, ${underReviewPublications.length} under review, ${projects.length} projects, ${blogPosts.length} notes)`)
