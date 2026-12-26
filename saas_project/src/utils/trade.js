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
