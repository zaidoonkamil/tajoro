/**
 * The pure decisions behind the "beauty" storefront (components/public/themes/
 * BeautyTheme.jsx). Kept apart from the components so `npm test` covers them.
 */
const HEX = /^#[0-9a-f]{6}$/i

/**
 * The shades a product comes in, from the colours the merchant gave its
 * options: at most `max` of them, and how many more there are.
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

/** The objects standing beside the category headings, in turn. */
export const BEAUTY_PROPS = ['lipstick', 'polish', 'brush', 'mascara', 'dropper']
export const propFor = (index) => BEAUTY_PROPS[index % BEAUTY_PROPS.length]
