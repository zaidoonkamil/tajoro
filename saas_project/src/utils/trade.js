/**
 * The pure decisions behind the trade designs (components/public/themes/trade).
 * Kept apart from the components so `npm test` covers them.
 */
const HEX = /^#[0-9a-f]{6}$/i

/**
 * The colours a product comes in, from those the merchant gave its options: at
 * most `max` of them, and how many more there are.
 */
export function shadesOf(item, max = 5) {
  const all = (item?.attributes ?? [])
    .flatMap((group) => (group.values ?? []).map((value) => group.colors?.[value]))
    .filter((hex) => HEX.test(hex ?? ''))
  const shades = [...new Set(all.map((hex) => hex.toLowerCase()))]
  return { shades: shades.slice(0, max), more: Math.max(0, shades.length - max) }
}

/**
 * How many of a category's products open it at full width, photo on one side
 * and words on the other. What is left is always even, so the two-column grid
 * under them never ends on a hole. Search results are the plain grid.
 */
export function featureCount(count, searching = false) {
  if (searching || count < 1) return 0
  return count % 2 ? 1 : 2
}

/**
 * How a category is laid out. A design names its layouts in turn: 'sides' (the
 * full-width products above, then a grid) or 'rail' (one row to swipe). A rail
 * needs enough to swipe through and not so many that the end is never seen.
 */
export function tradeLayout(layouts, index, count, searching = false) {
  if (searching) return 'grid'
  const layout = layouts[index % layouts.length]
  return layout === 'rail' && (count < 3 || count > 12) ? 'sides' : layout
}

const unit = (value) => Math.max(0, Math.min(1, value))

/**
 * How far scrolling has carried something, each 0 to 1. `box` is its place on
 * the screen, `height` the screen's, `left` how much page is still below.
 *   ''      a drawing: works as it climbs from the bottom to a third down
 *   'item'  a product: p uncovers it, done while it is still low on the screen
 *           so nobody waits for it; q as it leaves over the top
 *   'row'   the same for a row of products, which leaves as it is
 *   'band'  p from its first sight to its last
 *   'away'  the first screen: q as its object goes up and out
 *   'page'  p down the whole menu
 */
export function scrollStage(kind, box, height, left = Infinity) {
  if (kind === 'band') return { p: unit((height - box.top) / (height + box.height)), q: 0 }
  if (kind === 'away') return { p: 1, q: unit((-box.top - height * 0.08) / (box.height * 0.5)) }
  if (kind === 'page') return { p: unit((height * 0.6 - box.top) / Math.max(1, box.height - height * 0.2)), q: 0 }
  const [from, span] = kind === 'item' || kind === 'row' ? [0.97, 0.36] : [0.95, 0.6]
  // What sits at the very end of the page can't climb any further: finish it there.
  const p = unit(Math.max((height * from - box.top) / (height * span), 1 - left / (height * 0.25)))
  return { p, q: kind === 'item' ? unit((70 - box.top) / Math.max(1, box.height)) : 0 }
}
