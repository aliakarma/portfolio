// Run: node --test lib/searchRank.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { rankResults } from './searchRank.js'

const mk = (title, extra = '') => ({ title, haystack: `${title} ${extra}`.toLowerCase() })
const index = [
  mk('Federated privacy attacks', 'agentic systems'),
  mk('Agentic AI governance', 'blockchain audit'),
  mk('Water reuse forecasting', 'mentions agentic once'),
]

test('every word must match', () => {
  assert.deepEqual(rankResults(index, 'agentic blockchain').map(e => e.title), ['Agentic AI governance'])
})

test('title matches rank above body-only matches', () => {
  assert.equal(rankResults(index, 'agentic')[0].title, 'Agentic AI governance')
})

test('empty query returns nothing', () => {
  assert.deepEqual(rankResults(index, '   '), [])
})
