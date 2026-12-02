// data/news.js — milestones that are NOT papers.
//
// Every paper in data/publications.js and data/underReview.js appears in the
// news feed automatically (see newsItems() in lib/content.js). Add only other
// events here: internships, talks, awards, preprint releases.
//
// Fields: id (unique), date ("Month D, YYYY"), title,
//         venue (optional), publicationId (optional: links the item to a paper).

export const newsEvents = [
  {
    id: 'icieict-2026-upcoming',
    date: 'December 2, 2026',
    title: 'arXiv preprint released (2612.00106) ahead of upcoming ICIEICT 2026 presentation in Athens, Greece (Dec 4–7) on secure edge–cloud watchlist identification',
    venue: 'ICIEICT 2026 · Greece',
    publicationId: 111,
  },
  {
    id: 'icisc-2026-presentation',
    date: 'November 20, 2026',
    title: 'Presented Execution-Bound Authorization for Delegated AI Agents (EBDP) online at the 29th ICISC 2026 conference in Seoul, South Korea',
    venue: 'ICISC 2026 · South Korea',
    publicationId: 112,
  },
  {
    id: 'vtc-2026-presentation',
    date: 'September 6, 2026',
    title: 'Presented work on gradient-based client identity inference in federated learning at IEEE VTC2026-Fall',
    venue: 'IEEE VTC2026-Fall',
    publicationId: 17,
  },
  {
    id: 'kscdr-grant-2026',
    date: 'June 30, 2026',
    title: 'Published KSCDR-funded research on inclusive assistive & federated agentic AI (Grant KSRG-2026-321)',
    venue: 'KSCDR',
    publicationId: 12,
  },
  {
    id: 'kfupm-internship',
    date: 'June 1, 2026',
    title: 'Started a research internship at the AI V&V Lab, King Fahd University of Petroleum and Minerals (KFUPM)',
  },
  {
    id: 'climate-preprint',
    date: 'April 27, 2026',
    title: 'Preprint released: Agentic AI for Climate-Resilient Cities: A PRISMA-Guided Review and Digital Twin Framework',
    venue: 'Preprints.org',
    publicationId: 16,
  },
  {
    id: 'icetas-2026-award',
    date: 'April 2, 2026',
    title: 'Received Certificate of Appreciation (Research Excellence) for Agentic AI Governance at 10th ICETAS 2026',
    venue: 'ICETAS 2026',
    publicationId: 10,
  },
  {
    id: 'icbdt-2025-award',
    date: 'November 28, 2025',
    title: 'Received Certificate of Appreciation for presented multi-agent AI research at ICBDT 2025',
    venue: 'ICBDT 2025',
    publicationId: 3,
  },
]
