import assert from 'node:assert/strict'
import { test } from 'node:test'
import { seed, dayKey, offset, percent, sortSchedule, warnings } from './model.ts'

test('local dates survive rollovers and the next launch sorts first', () => {
  const now = new Date(2026, 11, 31, 23)
  const items = seed(now)
  assert.equal(dayKey(offset(now, 1)), '2027-01-01')
  assert.equal(items[0].when, '2027-01-02T18:00')
  assert.deepEqual([...items].reverse().sort(sortSchedule), items)
  assert.equal(items.filter((r) => warnings(r, items, +now).length).length, 2)
  assert.equal(percent(items[1]), 80)
})

test('only flag a shared time on a shared platform and clear after release', () => {
  const now = new Date()
  const [a, b] = seed(now)
  b.when = a.when
  assert.equal(warnings(a, [a, b], +now).length, 1)
  b.platforms = ['Spotify']
  assert.deepEqual(warnings(a, [a, b], +now), [])
  b.status = 'Released'
  assert.deepEqual(warnings(b, [a, b], +now), [])
})

test('the final blocker names the task and disappears when completed', () => {
  const today = new Date(2026, 11, 26)
  const items = seed(today)
  const single = items[1]
  assert.deepEqual(warnings(single, items, +today), ['Promotional assets pending'])
  single.done.push('Promotional assets')
  assert.deepEqual(warnings(single, items, +today), [])
})
