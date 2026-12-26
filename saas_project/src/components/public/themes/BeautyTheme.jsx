import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, useReducedMotion } from 'framer-motion'
import Icon from '../../ui/Icon'
import Price from '../Price'
import RollingPrice from '../RollingPrice'
import AboutStore from './AboutStore'
import { BeautyProp, Smear } from './BeautyProps'
import { OpenStatus, StorefrontTools } from './ThemeShared'
import { directionFor } from '../../../i18n/languages'
import { useVerticalT } from '../../../hooks/useVerticalT'
import { useActiveTabInView } from '../../../hooks/useActiveTabInView'
import { useBeautyMotion } from '../../../hooks/useBeautyMotion'
import { useShutter } from '../../../hooks/useShutter'
import { featureCount, propFor, shadesOf } from '../../../utils/beauty'
import { itemState } from '../../../utils/itemState'
import { focusPosition } from '../../../utils/coverFocus'
import { leaveFrom } from '../../../utils/photoFlight'
import { saleItems, stageItems } from '../../../utils/vitrine'
import './beauty.css'

/**
 * "Beauty" — made for cosmetics shops.
 *
 * The first screen is a powder compact. It waits closed while the products
 * load, then opens: its mirror shows a product, its pans choose which. Down the
 * page, category names are painted on in a stroke of the store's colour, photos
 * are cut like the tip of a lipstick, and cosmetics stand at alternating sides,
 * working as the page scrolls. Shades a product comes in show on its card.
 *
 * Styling is beauty.css; the shared motion is hooks/useShopMotion.js.
 */
const ADVANCE_MS = 4200
const MAX_ADVANCES = 8
const PANS = 5
const SWIPE_PX = 36

const hasOptions = (item) => Boolean(item.variants?.length || item.attributes?.length)

function Shades({ item }) {
  const { shades, more } = shadesOf(item)
  if (!shades.length) return null
  // The product sheet names them; here they are colour at a glance.
  return (
    <span aria-hidden="true" className="b-shades">
      {shades.map((hex) => (
        <i key={hex} style={{ background: hex }} />
      ))}
      {more > 0 && <b dir="ltr">+{more}</b>}
    </span>
  )
}

/* ── The compact ──────────────────────────────────────────────────────── */

function Compact({ items, active, opened, logo, name, onPick, onOpen, onTouch }) {
  const { t } = useVerticalT()
  const { i18n } = useTranslation()
  const sign = directionFor(i18n.language) === 'rtl' ? -1 : 1
  const lidRef = useRef(null)
  const press = useRef(null)
  const swiped = useRef(false)
  const current = items[active]

  const lean = (degrees) => lidRef.current?.style.setProperty('--lean', `${degrees}deg`)
  const onPointerMove = (event) => {
    if (press.current == null) return
    const dx = event.clientX - press.current
    if (!swiped.current && Math.abs(dx) < 8) return
    if (!swiped.current) event.currentTarget.setPointerCapture?.(event.pointerId)
    swiped.current = true
    onTouch()
    lean(Math.max(-24, Math.min(24, dx / 5)))
  }
  const onPointerEnd = (event) => {
    if (press.current == null) return
    const dx = event.clientX - press.current
    press.current = null
    lean(0)
    if (swiped.current && event.type === 'pointerup' && Math.abs(dx) > SWIPE_PX) {
      onPick((active + (dx * sign < 0 ? 1 : -1) + items.length) % items.length)
    }
  }

  return (
    <div className={`b-compact ${opened ? 'is-open' : ''}`}>
      <div ref={lidRef} className="b-lid">
        <span aria-hidden="true" className="b-lid-top">
          {logo ? <img src={logo} alt="" /> : <b className="b-display">{name.charAt(0)}</b>}
        </span>
        <button
          type="button"
          tabIndex={opened && current ? 0 : -1}
          aria-label={current?.name}
          className="b-mirror"
          onPointerDown={(event) => {
            if (event.button) return
            press.current = event.clientX
            swiped.current = false
          }}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onClick={(event) => {
            // A swipe also ends in a click.
            if (swiped.current && event.detail) return
            leaveFrom(event.currentTarget.querySelector('.is-shown img'))
            onOpen(current)
          }}
        >
          {items.map((item, index) => {
            const { cover, focus } = itemState(item)
            return (
              <span
                key={item.id}
                className={`b-reflection ${index === active ? 'is-shown' : ''}`}
                style={{ '--from': Math.sign(index - active) * sign }}
              >
                {cover ? (
                  <img src={cover} alt="" draggable="false" decoding="async" style={{ objectPosition: focusPosition(focus) }} />
                ) : (
                  <b className="b-display">{item.name.charAt(0)}</b>
                )}
              </span>
            )
          })}
          <span key={current?.id} aria-hidden="true" className="b-glint" />
        </button>
      </div>
      <div role="group" aria-label={t('public.vitrine.stage')} className="b-base">
        {items.map((item, index) => {
          const { cover, focus } = itemState(item)
          return (
            <button
              key={item.id}
              type="button"
              tabIndex={opened ? 0 : -1}
              aria-label={item.name}
              aria-pressed={index === active}
              onClick={() => {
                onTouch()
                onPick(index)
              }}
              className="b-pan"
              style={{ '--i': index, '--rise': Math.abs(index - (items.length - 1) / 2) }}
            >
              {cover ? <img src={cover} alt="" style={{ objectPosition: focusPosition(focus) }} /> : item.name.charAt(0)}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function BeautyHeader({
  profile,
  businessName,
  reviewsEnabled,
  reviewCount,
  avgRating,
  isOpen,
  searchOpen,
  onToggleSearch,
  onAbout,
  categories,
  menuLoading,
  onOpen,
  onQuickAdd,
}) {
  const { t } = useVerticalT()
  const reduceMotion = useReducedMotion()
  const ref = useRef(null)
  useBeautyMotion(ref)
  const { items, start } = useMemo(() => stageItems(categories, PANS), [categories])
  const lid = useShutter(items[start], reduceMotion)
  const opened = lid !== 'closed' && items.length > 0
  const [picked, setPicked] = useState(null)
  const [touched, setTouched] = useState(false)
  const active = Math.min(picked ?? Math.max(0, start), Math.max(0, items.length - 1))
  const current = items[active]
  const showing = !searchOpen && (items.length > 0 || menuLoading)

  // The mirror goes round the pans by itself for a while, until it is touched.
  useEffect(() => {
    if (lid !== 'open' || !showing || reduceMotion || touched || items.length < 2) return undefined
    let count = 0
    const timer = window.setInterval(() => {
      if (document.hidden || window.scrollY > window.innerHeight * 0.7) return
      count += 1
      if (count >= MAX_ADVANCES) window.clearInterval(timer)
      setPicked((from) => ((from ?? start) + 1) % items.length)
    }, ADVANCE_MS)
    return () => window.clearInterval(timer)
  }, [lid, showing, reduceMotion, touched, items.length, start])

  const add = () => {
    leaveFrom(ref.current?.querySelector('.b-reflection.is-shown img'))
    onQuickAdd(current)
  }

  return (
    <header ref={ref} className="sf-header b-header">
      <div className="b-topbar">
        <div className="flex min-w-0 items-center gap-3">
          {profile.logo && <img src={profile.logo} alt="" decoding="async" className="v-logo" />}
          <OpenStatus isOpen={isOpen} className="b-status" />
        </div>
        <StorefrontTools searchOpen={searchOpen} onToggleSearch={onToggleSearch} />
      </div>

      <div className={`b-hero ${showing ? '' : 'is-bare'}`}>
        <h1 dir="auto" className={`b-name b-display ${businessName.length > 12 ? 'is-long' : ''}`}>
          {businessName}
        </h1>
        {showing && (
          <>
            <div className="b-vanity">
              <Smear className="b-stroke" />
              <BeautyProp name="lipstick" className="is-start" />
              <BeautyProp name="polish" className="is-end" />
              <Compact
                items={items}
                active={active}
                opened={opened}
                logo={profile.logo}
                name={businessName}
                onPick={setPicked}
                onOpen={onOpen}
                onTouch={() => setTouched(true)}
              />
            </div>
            <div className={`b-caption ${opened ? '' : 'is-waiting'}`}>
              {current && (
                <>
                  <div className="min-w-0">
                    <motion.p
                      key={current.id}
                      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      dir="auto"
                      className="b-caption-name b-display line-clamp-2"
                    >
                      {current.name}
                    </motion.p>
                    <p className="b-price">
                      <RollingPrice value={current.price} currency={current.currency} className="price-text" />
                      {itemState(current).hasDiscount && (
                        <Price value={itemState(current).originalPrice} currency={current.currency} className="v-was" />
                      )}
                    </p>
                    <Shades item={current} />
                  </div>
                  <button type="button" onClick={add} className="b-buy">
                    <Icon name="plus" className="h-5 w-5" />
                    {t('public.add')}
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>

      {!searchOpen && (
        <AboutStore
          profile={profile}
          reviewsEnabled={reviewsEnabled}
          reviewCount={reviewCount}
          avgRating={avgRating}
          onAbout={onAbout}
        />
      )}
    </header>
  )
}

/* ── Category navigation ──────────────────────────────────────────────── */

export function BeautyCategoryNav({ categories, activeId, onSelect }) {
  const barRef = useActiveTabInView(activeId)
  const reduceMotion = useReducedMotion()
  return (
    <nav className="sf-category-nav b-nav">
      <div ref={barRef} className="scrollbar-hide v-nav-row">
        {categories.map((category) => {
          const active = category.id === activeId
          return (
            <button
              key={category.id}
              type="button"
              data-category-id={category.id}
              onClick={() => onSelect(category.id)}
              aria-current={active ? 'true' : undefined}
              className={`b-nav-item b-display ${active ? 'is-active' : ''}`}
            >
              {/* One stroke of colour that slides between the categories. */}
              {active && (
                <motion.span
                  layoutId="b-nav-smear"
                  aria-hidden="true"
                  className="b-nav-smear"
                  transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 340, damping: 26 }}
                />
              )}
              {category.name}
            </button>
          )
        })}
      </div>
    </nav>
  )
}

/* ── Products ─────────────────────────────────────────────────────────── */

/** `look`: 'card' in the grid, 'feature' at full width, 'round' in the sale. */
function Product({ item, look, onOpen, onQuickAdd }) {
  const { t } = useVerticalT()
  const [added, setAdded] = useState(false)
  const { cover, focus, blocked, status, originalPrice, hasDiscount, discountPct } = itemState(item)
  const feature = look === 'feature'

  useEffect(() => {
    if (!added) return undefined
    const timer = window.setTimeout(() => setAdded(false), 1300)
    return () => window.clearTimeout(timer)
  }, [added])

  const add = () => {
    onQuickAdd(item)
    if (hasOptions(item)) return // opens the sheet to choose; nothing added yet
    setAdded(true)
  }

  return (
    <div data-shop-card="" className={`b-item b-${look} ${blocked ? 'is-blocked' : ''}`}>
      <button type="button" onClick={() => onOpen(item)} aria-label={item.name} className="b-open" />
      <div className="b-frame">
        <div data-shop-photo className="b-photo">
          {cover ? (
            <img src={cover} alt="" loading="lazy" decoding="async" style={{ objectPosition: focusPosition(focus) }} />
          ) : (
            <span aria-hidden="true" className="b-letter b-display">{item.name.charAt(0)}</span>
          )}
          {hasDiscount && !blocked && (
            <span data-shop-tag="wide" className="b-discount b-display">
              <bdi dir="ltr">-{discountPct}%</bdi>
            </span>
          )}
          {status && (
            <span className="b-state">{status === 'unavailable' ? t('public.unavailable') : t('public.outOfStock')}</span>
          )}
          {/* Bought: a stroke of colour goes across it. */}
          {added && <Smear className="b-bought" />}
        </div>
        {!blocked && !feature && (
          <button
            type="button"
            data-shop-add
            onClick={add}
            aria-label={t('public.quickAdd', { name: item.name })}
            className={`b-add ${added ? 'is-added' : ''}`}
          >
            <Icon name={added ? 'check' : 'plus'} className="h-5 w-5" />
          </button>
        )}
      </div>
      <div className="b-text">
        {item.brand && <span className="b-brand">{item.brand}</span>}
        <h4 className={`b-item-name line-clamp-2 ${feature ? 'b-display' : ''}`}>{item.name}</h4>
        {feature && item.description && <p dir="auto" className="b-about line-clamp-3">{item.description}</p>}
        <Shades item={item} />
        <p className="b-price">
          <Price value={item.price} currency={item.currency} className="price-text" />
          {hasDiscount && <Price value={originalPrice} currency={item.currency} className="v-was" />}
        </p>
        {feature && !blocked && (
          <button type="button" data-shop-add onClick={add} aria-label={t('public.quickAdd', { name: item.name })} className="b-buy">
            <Icon name={added ? 'check' : 'plus'} className="h-5 w-5" />
            {t('public.add')}
          </button>
        )}
      </div>
    </div>
  )
}

function Heading({ children }) {
  return (
    <h3 className="b-title b-display">
      <Smear />
      <span>{children}</span>
    </h3>
  )
}

export function BeautyMenu({ categories, onOpen, onQuickAdd, searching }) {
  const { t } = useVerticalT()
  const ref = useRef(null)
  useBeautyMotion(ref)
  const sale = useMemo(() => (searching ? [] : saleItems(categories)), [categories, searching])
  const product = (look) => (item) => (
    <Product key={item.id} item={item} look={look} onOpen={onOpen} onQuickAdd={onQuickAdd} />
  )
  return (
    <div ref={ref} className="b-menu">
      {sale.length >= 2 && (
        <section className="b-sale">
          <h3 data-shop-title className="b-title b-display">{t('public.vitrine.sale')}</h3>
          <div className="v-rail b-rail scrollbar-hide">{sale.slice(0, 10).map(product('round'))}</div>
        </section>
      )}
      {categories.map((category, index) => {
        // The menu loads in pages, so a category can be here before its items.
        if (!category.items.length) return null
        const features = featureCount(category.items.length, searching)
        const rest = category.items.slice(features)
        return (
          <section
            key={category.id}
            id={`category-${category.id}`}
            className={`b-section ${index % 2 ? 'is-flipped' : ''}`}
          >
            <div className="b-head">
              <Heading>{category.name}</Heading>
              {!searching && <BeautyProp name={propFor(index)} />}
            </div>
            {/* On a wide screen a pair left over stands beside the features. */}
            <div className={features > 0 && rest.length === 2 ? 'b-body is-split' : 'b-body'}>
              {features > 0 && (
                <div className="b-features" data-count={features}>
                  {category.items.slice(0, features).map(product('feature'))}
                </div>
              )}
              {rest.length > 0 && <div className="b-grid">{rest.map(product('card'))}</div>}
            </div>
          </section>
        )
      })}
    </div>
  )
}
