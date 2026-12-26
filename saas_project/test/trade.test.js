import test from 'node:test'
import assert from 'node:assert/strict'
import { featureCount, shadesOf, tradeLayout } from '../src/utils/trade.js'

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

test('tradeLayout: goes round the layouts, and a rail needs the products to fill it', () => {
  const layouts = ['sides', 'rail']
  assert.equal(tradeLayout(layouts, 0, 6), 'sides')
  assert.equal(tradeLayout(layouts, 1, 6), 'rail')
  assert.equal(tradeLayout(layouts, 1, 2), 'sides')
  assert.equal(tradeLayout(layouts, 1, 40), 'sides')
  assert.equal(tradeLayout(layouts, 1, 6, true), 'grid')
})
