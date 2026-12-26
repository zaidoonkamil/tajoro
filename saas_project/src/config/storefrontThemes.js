/**
 * Designs made for one trade (components/public/themes/trade), each downloaded
 * only by a store wearing it.
 */
export const TRADE_THEMES = [
  'beauty',
  'perfume',
  'women',
  'men',
  'mobile',
  'jewellery',
  'toys',
  'sports',
  'gifts',
  'books',
]

/**
 * The storefront designs a merchant can pick in their profile.
 *
 * 'vitrine' is the default: what a store wears until it picks another, and what
 * it falls back to if its saved key is no longer offered. Keys are stored in merchants.storefront_theme; keep them in step
 * with STOREFRONT_THEMES in backend/src/utils/mappers.js.
 *
 * Every theme is painted in the merchant's own colours (--merchant-primary /
 * --merchant-shadow) and works in both light and dark mode. Only the page's
 * face changes — the cart, checkout and product sheet are shared, so ordering
 * behaves the same whichever design a store wears.
 */
export const STOREFRONT_THEMES = [
  'vitrine',
  'classic',
  'royal',
  'modern',
  'pure',
  'cafe',
  'neon',
  'magazine',
  'street',
  'garden',
  'boutique',
  ...TRADE_THEMES,
]

/**
 * Designs with an opening of their own: they wear the kit's palette, and the
 * shared shutter (components/public/ShopMotion.jsx) stays out of their way.
 */
export const OWN_ENTRANCE_THEMES = ['vitrine', ...TRADE_THEMES]

export const DEFAULT_STOREFRONT_THEME = 'vitrine'

export function normalizeStorefrontTheme(value) {
  return STOREFRONT_THEMES.includes(value) ? value : DEFAULT_STOREFRONT_THEME
}

/**
 * Designs built from the theme kit (components/public/themes/ThemeKit.jsx):
 * a header, a category navigation and an item layout, picked from the kit's
 * parts, then dressed by that theme's own CSS (index.css, .sf-theme-<key>).
 * Vitrine, classic, royal, modern and the trade designs have components of their own.
 *
 *   header: 'center' | 'split' | 'cover' | 'hero'
 *   nav:    'pills' | 'tabs'           (numbered: 01, 02 … on tabs and headings)
 *   items:  'row' | 'card' | 'editorial'
 */
export const KIT_LAYOUTS = {
  pure: { header: 'split', nav: 'pills', items: 'row' },
  cafe: { header: 'center', nav: 'pills', items: 'row' },
  neon: { header: 'cover', nav: 'pills', items: 'card' },
  magazine: { header: 'hero', nav: 'tabs', items: 'editorial', numbered: true },
  street: { header: 'split', nav: 'pills', items: 'card' },
  garden: { header: 'center', nav: 'pills', items: 'card' },
  boutique: { header: 'center', nav: 'tabs', items: 'card' },
}

/**
 * Display fonts a theme needs beyond the app's own (Cairo / Inter). Loaded only
 * on a storefront wearing that theme, so no other page pays for them.
 */
export const THEME_FONT_URLS = {
  // Covers every Kurdish letter as well as Arabic, which most display faces don't.
  vitrine: 'https://fonts.googleapis.com/css2?family=Beiruti:wght@700..900&display=swap',
  beauty: 'https://fonts.googleapis.com/css2?family=Marhey:wght@600;700&display=swap',
  perfume: 'https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&display=swap',
  women: 'https://fonts.googleapis.com/css2?family=Zain:wght@800;900&display=swap',
  men: 'https://fonts.googleapis.com/css2?family=Kufam:wght@600;700&display=swap',
  mobile: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@600;700&display=swap',
  jewellery: 'https://fonts.googleapis.com/css2?family=Mirza:wght@600;700&display=swap',
  toys: 'https://fonts.googleapis.com/css2?family=Playpen+Sans+Arabic:wght@600;800&display=swap',
  sports: 'https://fonts.googleapis.com/css2?family=Vazirmatn:wght@900&display=swap',
  gifts: 'https://fonts.googleapis.com/css2?family=Harmattan:wght@600;700&display=swap',
  books: 'https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@600;700&display=swap',
  royal: 'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap',
  cafe: 'https://fonts.googleapis.com/css2?family=Reem+Kufi:wght@500;700&display=swap',
  magazine: 'https://fonts.googleapis.com/css2?family=El+Messiri:wght@500;700&display=swap',
  street: 'https://fonts.googleapis.com/css2?family=Lalezar&display=swap',
  boutique: 'https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@300;500;700&display=swap',
}

/**
 * How far below the top of the viewport a section's heading must reach before
 * the category navigation calls it current — the height of that theme's
 * sticky bar, plus breathing room. Classic's bar isn't sticky; the kit's bars
 * are all about the same height.
 */
export const SCROLL_SPY_OFFSETS = { vitrine: 130, trade: 130, classic: 100, royal: 120, modern: 150, kit: 130 }

/**
 * The frame each design shows a product's cover in, for the cover-framing
 * editor (components/menu/CoverFocusEditor): its aspect ratio, whether it is
 * round, and where the photo sits when the merchant hasn't dragged it — the
 * classic card has always shown the top of the photo.
 */
const SQUARE = { aspect: '1 / 1', round: false, fallback: '50% 50%' }
export const CARD_FRAMES = {
  vitrine: { aspect: '4 / 5', round: false, fallback: '50% 50%' },
  beauty: { aspect: '4 / 5', round: false, fallback: '50% 50%' },
  perfume: { aspect: '4 / 5', round: false, fallback: '50% 50%' },
  women: { aspect: '3 / 4', round: false, fallback: '50% 50%' },
  men: { aspect: '4 / 5', round: false, fallback: '50% 50%' },
  mobile: { aspect: '4 / 5', round: false, fallback: '50% 50%' },
  jewellery: { aspect: '5 / 6', round: false, fallback: '50% 50%' },
  toys: SQUARE,
  sports: { aspect: '4 / 5', round: false, fallback: '50% 50%' },
  gifts: SQUARE,
  books: { aspect: '4 / 5', round: false, fallback: '50% 50%' },
  classic: { aspect: '4 / 3', round: false, fallback: '50% 0%' },
  royal: SQUARE,
  modern: SQUARE,
  pure: SQUARE,
  cafe: SQUARE,
  neon: SQUARE,
  magazine: { aspect: '4 / 5', round: false, fallback: '50% 50%' },
  street: SQUARE,
  garden: { aspect: '1 / 1', round: true, fallback: '50% 50%' },
  boutique: { aspect: '3 / 4', round: false, fallback: '50% 50%' },
}

export function cardFrame(themeKey) {
  return CARD_FRAMES[normalizeStorefrontTheme(themeKey)]
}
