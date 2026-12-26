import { useTranslation } from 'react-i18next'
import Icon from '../ui/Icon'
import RollingPrice from './RollingPrice'

/**
 * Floating bottom navigation for the storefront: back to the menu's top, search,
 * and the cart.
 *
 * All three are quiet until there is something to do. Once the cart holds
 * anything it becomes the bar's one filled button, in the store's colour, and
 * carries the count and the running total.
 *
 * Sits at z-40, below the z-50 modals/sheets, so opening the cart or a product
 * hides it behind the backdrop rather than floating on top. The bar's surface
 * comes from each theme's CSS (index.css, `.storefront-nav nav`).
 *
 * `peek` — photos of what is in the cart, shown standing out of the cart button
 * like shopping out of a bag. Decoration.
 */
export default function StorefrontNav({
  itemCount = 0,
  total = 0,
  currency = 'IQD',
  searchOpen = false,
  onMenuClick,
  onSearchClick,
  onCartClick,
  peek = [],
}) {
  const { t } = useTranslation()
  const filled = itemCount > 0

  return (
    <div className="storefront-nav pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-3">
      <div className="relative">
        {peek.length > 0 && (
          <span aria-hidden="true" className="nav-peek">
            {peek.map((photo) => (
              <img key={photo} src={photo} alt="" decoding="async" />
            ))}
          </span>
        )}
        <nav className="nav-bar pointer-events-auto relative border border-slate-200/70 bg-white dark:border-white/10 dark:bg-slate-900">
          <button type="button" onClick={onMenuClick} className="nav-item text-slate-700 dark:text-slate-100">
            <Icon name="home" className="h-[1.35rem] w-[1.35rem]" />
            <span>{t('public.nav.menu')}</span>
          </button>
          <button
            type="button"
            onClick={onSearchClick}
            aria-pressed={searchOpen}
            className="nav-item text-slate-700 dark:text-slate-100"
          >
            <Icon name="search" className="h-[1.35rem] w-[1.35rem]" />
            <span>{t('public.search')}</span>
          </button>
          <button
            type="button"
            data-cart-button // where utils/flyToCart.js lands
            onClick={onCartClick}
            className={`nav-item ${filled ? 'nav-cart accent-surface text-white' : 'text-slate-700 dark:text-slate-100'}`}
          >
            <span className="relative">
              <Icon name="cart" className="h-[1.35rem] w-[1.35rem]" />
              {filled && (
                <span key={itemCount} className="nav-count">
                  {itemCount}
                </span>
              )}
            </span>
            {filled ? (
              <span className="nav-cart-text">
                <span>{t('public.nav.cart')}</span>
                <RollingPrice value={total} currency={currency} className="whitespace-nowrap tabular-nums" />
              </span>
            ) : (
              <span>{t('public.nav.cart')}</span>
            )}
          </button>
        </nav>
      </div>
    </div>
  )
}
