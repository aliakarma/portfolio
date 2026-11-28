// Run: node --test scripts/generate_og.test.js
const test = require('node:test')
const assert = require('node:assert/strict')
const { wrap, pageName } = require('./generate_og')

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
