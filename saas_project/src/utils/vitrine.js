/**
 * The pure decisions behind the "vitrine" storefront (components/public/themes/
 * VitrineTheme.jsx): which ink reads on the store's colour, which products go
 * on the stage, how the name breaks, and how each section is laid out. Kept
 * apart from the components so `npm test` can cover them.
 */
import { itemState } from './itemState.js'

const DARK_INK = '#141210'
const LIGHT_INK = '#ffffff'

function luminance(hex) {
  const channels = [1, 3, 5].map((at) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

/**
 * Text colour for a surface painted in the merchant's own colour, which can be
 * anything from yellow to near-black. White wins while it is comfortably
 * legible at display sizes (3.6:1); below that, whichever contrasts more.
 */
export function readableInk(hex) {
  if (!/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(hex ?? '')) return LIGHT_INK
  const surface = luminance(hex)
  const white = 1.05 / (surface + 0.05)
  if (white >= 3.6) return LIGHT_INK
  const dark = (surface + 0.05) / (luminance(DARK_INK) + 0.05)
  return dark > white ? DARK_INK : LIGHT_INK
}

/**
 * The products on the stage, at most `max`, best one in the middle.
 *
 * Only orderable ones, with photos if any have them. Taken in turn from each
 * category so the stage shows the breadth of the shop, discounts first. The
 * order returned is the order they stand in, and `start` is the middle.
 */
export function stageItems(categories, max = 7) {
  const orderable = (categories ?? []).map((category) =>
    (category.items ?? []).filter((item) => !itemState(item).blocked),
  )
  const anyPhoto = orderable.some((items) => items.some((item) => itemState(item).cover))
  const queues = orderable.map((items) =>
    items
      .filter((item) => !anyPhoto || itemState(item).cover)
      .sort((a, b) => Number(itemState(b).hasDiscount) - Number(itemState(a).hasDiscount)),
  )
  const picked = []
  for (let round = 0; picked.length < max && queues.some((queue) => queue.length > round); round += 1) {
    for (const queue of queues) {
      if (queue[round] && picked.length < max) picked.push(queue[round])
    }
  }
  // Deal outwards from the middle: 1st centre, 2nd after it, 3rd before it, …
  const items = []
  picked.forEach((item, index) => (index % 2 ? items.push(item) : items.unshift(item)))
  return { items, start: items.indexOf(picked[0]) }
}

/** A short name stays on one line; a long one breaks into two balanced lines. */
export function nameLines(name, singleLineMax = 13) {
  const words = String(name ?? '').trim().split(/\s+/).filter(Boolean)
  const whole = words.join(' ')
  if (words.length < 2 || whole.length <= singleLineMax) return [whole]
  let best = null
  for (let at = 1; at < words.length; at += 1) {
    const lines = [words.slice(0, at).join(' '), words.slice(at).join(' ')]
    const longest = Math.max(lines[0].length, lines[1].length)
    if (!best || longest < best.longest) best = { lines, longest }
  }
  return best.lines
}

/**
 * How a category is laid out, so scrolling the shop isn't one endless grid:
 * a large lead product, then a sideways rail, then a plain grid, repeating.
 * A layout is only used where the number of products fills it, and search
 * results are always the plain grid.
 */
export function sectionLayout(index, count, searching = false) {
  if (searching) return 'grid'
  if (index % 3 === 0 && count >= 5) return 'lead'
  if (index % 3 === 1 && count >= 4 && count <= 10) return 'rail'
  return 'grid'
}

/** Orderable discounted products, biggest saving first. */
export function saleItems(categories) {
  return (categories ?? [])
    .flatMap((category) => category.items ?? [])
    .filter((item) => {
      const state = itemState(item)
      return state.hasDiscount && !state.blocked
    })
    .sort((a, b) => itemState(b).discountPct - itemState(a).discountPct)
}
