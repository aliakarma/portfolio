// Run: node --test lib/cite.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { formatAPA, formatIEEE } from './cite.js'

const pub = {
  title: 'A Paper',
  authorsStr: 'Salman Jan, Hatem M. El-boghdadi, Ali Akarma',
  venue: 'IEEE International Conference on Computing and Applications (ICCA)',
  type: 'conference',
  year: 2025,
  status: 'published',
  doi: 'https://doi.org/10.1109/ICCA.2025.1',
}

test('APA: family-name-first authors, ampersand, DOI link', () => {
  assert.equal(
    formatAPA(pub),
    'Jan, S., El-boghdadi, H. M., & Akarma, A. (2025). A Paper. IEEE International Conference on Computing and Applications (ICCA). https://doi.org/10.1109/ICCA.2025.1',
  )
})

test('IEEE: initials first, "in Proc." for conferences, bare DOI', () => {
  assert.equal(
    formatIEEE(pub),
    'S. Jan, H. M. El-boghdadi, and A. Akarma, "A Paper," in Proc. IEEE International Conference on Computing and Applications (ICCA), 2025, doi: 10.1109/ICCA.2025.1.',
  )
})

test('under-review papers are labelled, not attributed to a venue', () => {
  const p = { ...pub, status: 'under_review', doi: null, type: 'journal' }
  assert.match(formatAPA(p), /\(n\.d\.\)\. A Paper\. Manuscript under review\.$/)
  assert.match(formatIEEE(p), /"A Paper," manuscript under review, 2025\.$/)
})

test('planned papers are labelled, not attributed to a venue', () => {
  const p = { ...pub, status: 'planned', doi: null, type: 'conference', venue: 'International Conference on Machine Learning (ICML 2027)', year: 2027 }
  assert.match(formatAPA(p), /\(n\.d\.\)\. A Paper\. Planned manuscript\.$/)
  assert.match(formatIEEE(p), /"A Paper," planned manuscript, 2027\.$/)
})

test('IEEE uses et al. beyond six authors', () => {
  const p = { ...pub, authorsStr: 'A B, C D, E F, G H, I J, K L, M N' }
  assert.match(formatIEEE(p), /^A\. B et al\.,/)
})

test('surname particles stay attached to family name', () => {
  const p = { ...pub, authorsStr: 'Abdulwahid Al Abdulwahid, Ali Akarma' }
  assert.match(formatAPA(p), /^Al Abdulwahid, A\., & Akarma, A\./)
  assert.match(formatIEEE(p), /^A\. Al Abdulwahid and A\. Akarma,/)
})

test('IEEE avoids duplicating year when venue already contains it', () => {
  const p = {
    ...pub,
    authorsStr: 'Adeel Ahmad, Ali Akarma, Mansur Arief',
    venue: 'AAAI Conference on Artificial Intelligence (AAAI 2027)',
    year: 2027,
    status: 'accepted',
    doi: null,
  }
  assert.equal(
    formatIEEE(p),
    'A. Ahmad, A. Akarma, and M. Arief, "A Paper," in Proc. AAAI Conference on Artificial Intelligence (AAAI 2027), to be published.',
  )
})

test('doiPending hides unminted DOI in APA and IEEE citations', () => {
  const p = {
    ...pub,
    type: 'journal',
    venue: 'Frontiers in Artificial Intelligence',
    year: 2026,
    doiPending: true,
    url: 'https://www.frontiersin.org/articles/example',
  }
  assert.match(formatAPA(p), /https:\/\/www\.frontiersin\.org\/articles\/example$/)
  assert.doesNotMatch(formatIEEE(p), /doi:/)
})
