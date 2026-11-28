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

test('IEEE uses et al. beyond six authors', () => {
  const p = { ...pub, authorsStr: 'A B, C D, E F, G H, I J, K L, M N' }
  assert.match(formatIEEE(p), /^A\. B et al\.,/)
})
