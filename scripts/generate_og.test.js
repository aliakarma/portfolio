// Run: node --test scripts/generate_og.test.js
const test = require('node:test')
const assert = require('node:assert/strict')
const { wrap, pageName, paperEyebrow } = require('./generate_og')

test('wrap keeps whole words within the width', () => {
  assert.deepEqual(wrap('one two three four five', 9, 5), ['one two', 'three', 'four five'])
})

test('wrap adds an ellipsis when lines run out', () => {
  assert.deepEqual(wrap('alpha beta gamma delta epsilon', 11, 2), ['alpha beta', 'gamma delta…'])
})

test('a single word longer than the width still gets its own line', () => {
  assert.deepEqual(wrap('supercalifragilistic x', 5, 3), ['supercalifragilistic', 'x'])
})

test('page names match the Meta.js mapping', () => {
  assert.equal(pageName('/'), 'home')
  assert.equal(pageName('/research/'), 'research')
})

test('paperEyebrow avoids duplicating a year already in venueShort', () => {
  assert.equal(
    paperEyebrow({ venueShort: 'AAAI 2027', year: 2027 }, 'Accepted'),
    'RESEARCH PAPER · ACCEPTED · AAAI 2027',
  )
  assert.equal(
    paperEyebrow({ venueShort: 'ICLR 2027', year: 2027 }, 'Under review'),
    'RESEARCH PAPER · UNDER REVIEW · ICLR 2027',
  )
  assert.equal(
    paperEyebrow({ venueShort: 'ICISC 2026', year: 2026 }, 'Accepted'),
    'RESEARCH PAPER · ACCEPTED · ICISC 2026',
  )
  assert.equal(
    paperEyebrow({ venueShort: 'IEEE/SICE SII 2027', year: 2027 }, 'Accepted'),
    'RESEARCH PAPER · ACCEPTED · IEEE/SICE SII 2027',
  )
  assert.equal(
    paperEyebrow({ venueShort: 'PLoS One', year: 2026 }, 'Published'),
    'RESEARCH PAPER · PUBLISHED · PLOS ONE · 2026',
  )
  assert.equal(
    paperEyebrow({ venueShort: 'IEEE Access', year: 2026 }, 'Published'),
    'RESEARCH PAPER · PUBLISHED · IEEE ACCESS · 2026',
  )
})
