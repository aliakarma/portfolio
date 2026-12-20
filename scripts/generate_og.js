/*
  Share-preview images (1200x630 PNG) for every page and every paper:
    public/og/pages/<name>.png   (name: home, research, projects, ...)
    public/og/papers/<slug>.png  (slug: lib/slug.js, same as /research/<slug>/)
  components/Meta.js and pages/research/[slug].js point og:image at these.

  Runs in `npm run build` and only draws images that are missing, so a new
  paper always gets one. Text is SVG rendered by sharp with system fonts, which
  differ between machines (Georgia on Windows/macOS, a fallback serif on Linux
  CI). Generate locally and commit the files; `npm run og -- --force` redraws all.
*/
const fs = require('fs')
const path = require('path')
const { ROOT, loadDataExports } = require('./loadData')

const W = 1200
const H = 630
const SERIF = "Georgia, 'Times New Roman', serif"
const MONO = "Consolas, 'DejaVu Sans Mono', monospace"

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/* Greedy word wrap by character count; the last line gets an ellipsis if text remains. */
function wrap(text, maxChars, maxLines) {
  const words = String(text).split(/\s+/).filter(Boolean)
  const lines = []
  let line = ''
  for (let i = 0; i < words.length; i++) {
    const next = line ? `${line} ${words[i]}` : words[i]
    if (next.length <= maxChars || !line) { line = next; continue }
    lines.push(line)
    line = words[i]
    if (lines.length === maxLines) {
      lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[,:;.\s]+$/, '')}…`
      return lines
    }
  }
  if (line) lines.push(line)
  return lines
}

function frame(inner, avatar) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="glow" cx="0.85" cy="0.1" r="0.7">
      <stop offset="0" stop-color="#e8a900" stop-opacity="0.20"/>
      <stop offset="1" stop-color="#e8a900" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="#e8a900" stroke-opacity="0.06" stroke-width="1"/>
    </pattern>
    <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f4c040"/><stop offset="1" stop-color="#e8a900" stop-opacity="0.1"/>
    </linearGradient>
    <clipPath id="avatarClip"><circle cx="112" cy="560" r="32"/></clipPath>
  </defs>
  <rect width="${W}" height="${H}" fill="#08080f"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect x="64" y="72" width="4" height="400" fill="url(#bar)"/>
  ${inner}
  <line x1="64" y1="510" x2="${W - 64}" y2="510" stroke="#e8a900" stroke-opacity="0.25"/>
  ${avatar ? `<image x="80" y="528" width="64" height="64" clip-path="url(#avatarClip)" xlink:href="${avatar}" preserveAspectRatio="xMidYMid slice"/>
  <circle cx="112" cy="560" r="32" fill="none" stroke="#e8a900" stroke-opacity="0.6" stroke-width="2"/>` : ''}
  <text x="164" y="556" font-family="${SERIF}" font-size="30" fill="#f7f2e8">Ali <tspan fill="#f4c040">Akarma</tspan></text>
  <text x="164" y="586" font-family="${MONO}" font-size="18" fill="#bfb09a" letter-spacing="1">AI RESEARCHER · AGENTIC AI · AI V&amp;V</text>
  <text x="${W - 64}" y="572" font-family="${MONO}" font-size="20" fill="#f4c040" text-anchor="end">aliakarma.codes</text>
</svg>`
}

function paperEyebrow(p, statusLabel) {
  // Venue names like "ICML 2027" already carry the year.
  const year = /\b\d{4}\b/.test(p.venueShort) ? '' : ` · ${p.year}`
  return `RESEARCH PAPER · ${statusLabel} · ${p.venueShort}${year}`.toUpperCase()
}

function paperSvg(p, statusLabel, avatar) {
  const eyebrow = paperEyebrow(p, statusLabel)
  const titleLines = wrap(p.title, 36, 4)
  const size = titleLines.length > 3 ? 50 : 56
  const lead = size + 12
  const authors = p.authorsStr.split(/,\s*/)
  const authorLine = authors.length > 4 ? `${authors.slice(0, 3).join(', ')}, +${authors.length - 3} more` : authors.join(', ')
  const titleY = 192
  return frame(`
  <text x="96" y="118" font-family="${MONO}" font-size="20" fill="#f4c040" letter-spacing="2">${esc(wrap(eyebrow, 70, 1)[0])}</text>
  ${titleLines.map((l, i) => `<text x="96" y="${titleY + i * lead}" font-family="${SERIF}" font-size="${size}" fill="#f7f2e8">${esc(l)}</text>`).join('\n  ')}
  <text x="96" y="${titleY + titleLines.length * lead + 24}" font-family="${SERIF}" font-size="24" font-style="italic" fill="#d9cdb5">${esc(wrap(authorLine, 80, 1)[0])}</text>`, avatar)
}

function pageSvg(title, blurb, eyebrow, avatar) {
  const blurbLines = wrap(blurb, 58, 3)
  return frame(`
  <text x="96" y="140" font-family="${MONO}" font-size="20" fill="#f4c040" letter-spacing="3">${esc(eyebrow.toUpperCase())}</text>
  <text x="96" y="250" font-family="${SERIF}" font-size="84" fill="#f7f2e8">${esc(title)}</text>
  ${blurbLines.map((l, i) => `<text x="96" y="${330 + i * 46}" font-family="${SERIF}" font-size="34" fill="#d9cdb5">${esc(l)}</text>`).join('\n  ')}`, avatar)
}

/* Same mapping as ogImageFor() in components/Meta.js. */
const pageName = (href) => (href === '/' ? 'home' : href.replace(/\//g, ''))

async function main() {
  const sharp = require('sharp')
  const force = process.argv.includes('--force')
  const scholarData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'scholar.json'), 'utf8'))
  const { PAGES } = loadDataExports('data/nav.js')
  const { profile } = loadDataExports('data/profile.js', { scholarData })
  const { publications } = loadDataExports('data/publications.js')
  const { underReviewPublications } = loadDataExports('data/underReview.js')
  const { paperSlug } = loadDataExports('lib/slug.js')
  const STATUS = { published: 'Published', accepted: 'Accepted', under_review: 'Under review', planned: 'Planned' }

  const avatarPath = path.join(ROOT, 'public', 'profile-384.png')
  const avatar = fs.existsSync(avatarPath) ? `data:image/png;base64,${fs.readFileSync(avatarPath).toString('base64')}` : null

  const jobs = [
    ...PAGES.map(p => ({
      file: path.join(ROOT, 'public', 'og', 'pages', `${pageName(p.href)}.png`),
      svg: () => p.href === '/'
        ? pageSvg(profile.name, profile.summary, 'Portfolio', avatar)
        : pageSvg(p.title || p.label, p.blurb || '', profile.name, avatar),
    })),
    {
      file: path.join(ROOT, 'public', 'og', 'pages', 'demos-vnvspec.png'),
      svg: () => pageSvg(
        'VNVSpec Walkthrough',
        'From a high-level requirement to a compiled verdict, traceably.',
        profile.name,
        avatar,
      ),
    },
    ...[...publications, ...underReviewPublications].map(p => ({
      file: path.join(ROOT, 'public', 'og', 'papers', `${paperSlug(p)}.png`),
      svg: () => paperSvg(p, STATUS[p.status], avatar),
    })),
  ]

  let drawn = 0
  for (const job of jobs) {
    if (!force && fs.existsSync(job.file)) continue
    fs.mkdirSync(path.dirname(job.file), { recursive: true })
    await sharp(Buffer.from(job.svg())).png({ compressionLevel: 9, palette: true }).toFile(job.file)
    drawn++
  }
  console.log(`og images: ${drawn} drawn, ${jobs.length - drawn} already present (${jobs.length} total)`)
}

if (require.main === module) {
  main().catch(err => { console.error(err); process.exit(1) })
}

module.exports = { wrap, pageName, paperEyebrow }
