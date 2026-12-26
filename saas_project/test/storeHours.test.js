import test from 'node:test'
import assert from 'node:assert/strict'
import { ratingShares, storeNow, weekOf } from '../src/utils/storeHours.js'

test('the store is on Baghdad time wherever the customer is', () => {
  // 22:30 UTC on Friday is already Saturday 01:30 in Baghdad.
  const now = storeNow(new Date('2026-12-25T22:30:00Z'))
  assert.equal(now.day, 'Saturday')
  assert.ok(Math.abs(now.at - 1.5 / 24) < 1e-9)
})

test('a week marks today and leaves closed and missing days empty', () => {
  const week = weekOf([{ day: 'Sunday', open: '06:00', close: '18:00' }, { day: 'Friday', open: '10:00', close: '12:00', closed: true }], 'Sunday')
  assert.equal(week.length, 7)
  const sunday = week.find((day) => day.today)
  assert.deepEqual(sunday.spans, [[0.25, 0.75]])
  assert.ok(week.filter((day) => day.day !== 'Sunday').every((day) => day.closed && !day.spans.length))
})

test('hours past midnight carry into the next day, across the end of the week', () => {
  const week = weekOf([{ day: 'Friday', open: '18:00', close: '03:00' }], 'Friday')
  assert.deepEqual(week.at(-1).spans, [[0.75, 1]])
  assert.deepEqual(week[0].spans, [[0, 0.125]])
  assert.equal(week[0].closed, true)
  assert.deepEqual(weekOf([{ day: 'Monday', open: '09:00', close: '00:00' }], 'Monday')[2].spans, [[0.375, 1]])
})

test('ratings are shared out by stars', () => {
  assert.deepEqual(ratingShares([{ rating: 5 }, { rating: 5 }, { rating: 4 }, { rating: 1 }]).map((row) => row.count), [2, 1, 0, 0, 1])
  assert.ok(ratingShares([]).every((row) => row.share === 0))
})
