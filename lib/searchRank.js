/*
  Ranking for the search palette. Every query word must appear somewhere in an
  entry; entries whose title contains the words rank above body-only matches.
  No imports, so lib/searchRank.test.mjs can run it under plain Node.
*/
export function rankResults(index, query, limit = 12) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return index
    .filter(e => words.every(w => e.haystack.includes(w)))
    .map(e => {
      const title = e.title.toLowerCase()
      const score = words.reduce((s, w) => s + (title.includes(w) ? 2 : 0) + (title.startsWith(w) ? 1 : 0), 0)
      return { e, score }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(r => r.e)
}
