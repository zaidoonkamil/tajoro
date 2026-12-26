import test from 'node:test'
import assert from 'node:assert/strict'
import { nameLines, readableInk, saleItems, sectionLayout, stageItems } from '../src/utils/vitrine.js'

const item = (id, extra = {}) => ({ id, price: 1000, image: `/${id}.jpg`, availability: 'available', ...extra })

test('readableInk: dark ink on light colours, white on dark ones and on bad input', () => {
  assert.equal(readableInk('#ffc400'), '#141210')
  assert.equal(readableInk('#16a34a'), '#141210')
  assert.equal(readableInk('#d9300a'), '#ffffff')
  assert.equal(readableInk('#000000'), '#ffffff')
  assert.equal(readableInk(null), '#ffffff')
})

test('stageItems: takes from every category, discounts first, the first pick in the middle', () => {
  const { items, start } = stageItems([
    { items: [item(1), item(2, { originalPrice: 2000 })] },
    { items: [item(3)] },
  ])
  assert.deepEqual(items.map((i) => i.id).sort(), [1, 2, 3])
  assert.equal(items[start].id, 2)
  assert.equal(start, 1)
})

test('stageItems: leaves out what cannot be ordered, and photoless items unless none have one', () => {
  const ids = (categories, max) => stageItems(categories, max).items.map((i) => i.id)
  assert.deepEqual(ids([{ items: [item(1, { stock: 0 }), item(2, { image: null }), item(3)] }]), [3])
  assert.deepEqual(ids([{ items: [item(1, { image: null })] }]), [1])
  assert.deepEqual(ids([]), [])
  assert.equal(ids([{ items: Array.from({ length: 20 }, (_, i) => item(i)) }], 7).length, 7)
})

test('nameLines: short names stay whole, long ones break evenly and keep every word', () => {
  assert.deepEqual(nameLines('أناقة'), ['أناقة'])
  assert.deepEqual(nameLines('Soho Store'), ['Soho Store'])
  assert.equal(nameLines('Supercalifragilistic').length, 1)
  const long = nameLines('متجر النخبة للأزياء والإكسسوارات')
  assert.equal(long.length, 2)
  assert.equal(long.join(' '), 'متجر النخبة للأزياء والإكسسوارات')
})

test('sectionLayout: a layout is used only where the count fills it, never in search', () => {
  assert.equal(sectionLayout(0, 5), 'lead')
  assert.equal(sectionLayout(0, 2), 'grid')
  assert.equal(sectionLayout(1, 4), 'rail')
  assert.equal(sectionLayout(1, 40), 'grid')
  assert.equal(sectionLayout(0, 9, true), 'grid')
})

test('saleItems: orderable discounts only, biggest first', () => {
  const list = saleItems([
    { items: [item(1, { originalPrice: 1100 }), item(2, { originalPrice: 2000 }), item(3), item(4, { originalPrice: 9000, stock: 0 })] },
  ])
  assert.deepEqual(list.map((i) => i.id), [2, 1])
})
