/**
 * The designs made for one trade, each loaded only by a store wearing it. Keys
 * are listed in TRADE_THEMES (config/storefrontThemes.js).
 */
export const TRADE_DESIGNS = {
  beauty: () => import('./Beauty'),
  perfume: () => import('./Perfume'),
  women: () => import('./Women'),
  men: () => import('./Men'),
  mobile: () => import('./Mobile'),
  jewellery: () => import('./Jewellery'),
  toys: () => import('./Toys'),
  sports: () => import('./Sports'),
  gifts: () => import('./Gifts'),
  books: () => import('./Books'),
}
