// Run: node --test lib/vnvDemo.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { compile, allTests } from './vnvDemo.js'

const allPass = Object.fromEntries(allTests.map(t => [t, true]))

test('all tests passing satisfies every requirement', () => {
  const r = compile(allPass)
  assert.equal(r.satisfied, true)
  assert.equal(r.passed, r.total)
  assert.ok(r.moduleVerdicts.every(v => v.satisfied))
})

test('one failing test fails its module requirement and the top requirement', () => {
  const r = compile({ ...allPass, 'test_injection_suite[200 cases]': false })
  assert.equal(r.satisfied, false)
  assert.deepEqual(r.moduleVerdicts.map(v => v.satisfied), [true, false, true])
  assert.deepEqual(r.moduleVerdicts[1].failed, ['test_injection_suite[200 cases]'])
})

test('tests with no recorded result count as passing (no evidence of failure)', () => {
  assert.equal(compile({}).satisfied, true)
})
