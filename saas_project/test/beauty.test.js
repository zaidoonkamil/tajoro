import test from 'node:test'
import assert from 'node:assert/strict'
import { BEAUTY_PROPS, featureCount, propFor, shadesOf } from '../src/utils/beauty.js'

test('shadesOf: the option colours in order, without repeats, and how many are left out', () => {
  const item = {
    attributes: [
      { name: 'الدرجة', values: ['أ', 'ب', 'ج', 'د'], colors: { أ: '#AA0000', ب: '#aa0000', ج: '#00bb00', د: 'red' } },
      { name: 'الحجم', values: ['كبير'] },
    ],
  }
  assert.deepEqual(shadesOf(item), { shades: ['#aa0000', '#00bb00'], more: 0 })
  assert.deepEqual(shadesOf(item, 1), { shades: ['#aa0000'], more: 1 })
  assert.deepEqual(shadesOf({}), { shades: [], more: 0 })
  assert.deepEqual(shadesOf(null), { shades: [], more: 0 })
})

test('featureCount: always leaves an even number for the grid', () => {
  for (let count = 1; count < 30; count += 1) {
    const features = featureCount(count)
    assert.ok(features >= 1 && features <= count)
    assert.equal((count - features) % 2, 0)
  }
  assert.equal(featureCount(0), 0)
  assert.equal(featureCount(7, true), 0)
})

test('propFor: goes round the objects', () => {
  assert.equal(propFor(0), 'lipstick')
  assert.equal(propFor(BEAUTY_PROPS.length), 'lipstick')
})
