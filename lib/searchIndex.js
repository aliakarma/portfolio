/*
  Site-wide search index for the Ctrl+K palette (components/CommandPalette.js).
  The palette loads this with a dynamic import(), so the data files it pulls in
  land in a separate chunk that is only fetched when someone opens search.
*/
import { PAGES } from '../data/nav'
import { blogPosts } from '../data/blog'
import { projects } from '../data/projects'
import { allPublications, STATUS_LABELS, pubHref, noteHref } from './publications'
import { rankResults } from './searchRank'

const entry = (kind, title, sub, href, extra = '') => ({
  kind, title, sub, href,
  haystack: `${title} ${sub} ${extra}`.toLowerCase(),
})

export const searchIndex = [
  ...PAGES.map(p => entry('Page', p.title || p.label, p.blurb || 'Home page', p.href)),
  entry('Page', 'VNVSpec interactive walkthrough', 'From a requirement to a verdict, traceably', '/demos/vnvspec/', 'demo v&v traceability requirements tests'),
  ...allPublications.map(p => entry(
    'Paper', p.title, `${STATUS_LABELS[p.status]} · ${p.venueShort} · ${p.year}`, pubHref(p.id),
    `${p.authorsStr} ${p.venue} ${p.tags.join(' ')}`,
  )),
  ...blogPosts.map(n => entry('Note', n.title, `${n.category} · ${n.readTime}`, noteHref(n.id), n.excerpt)),
  ...projects.map(pr => entry(
    'Project', pr.title, (pr.tags || []).join(' · '), `/projects/#project-${pr.id}`, pr.description,
  )),
]

export const search = (query) => rankResults(searchIndex, query)
