/*
  URL slugs for per-paper pages (/research/<slug>/).
  No imports on purpose: scripts/generate_sitemap.js loads this file outside
  Next.js, so the sitemap and the site always agree on every paper's URL.

  A paper's slug is its `slug` field if set, otherwise the part of the title
  before a colon ("TriSovereign-ZT: Lineage-Aware ..." -> "trisovereign-zt"),
  otherwise the whole title, cut at a word boundary.
*/
export const slugify = (text) => String(text)
  .normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .toLowerCase()
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')

export const paperSlug = (p) => {
  if (p.slug) return p.slug
  const head = p.title.split(':')[0]
  const base = slugify(head.length >= 3 ? head : p.title)
  if (base.length <= 70) return base
  return base.slice(0, 70).replace(/-[^-]*$/, '')
}
