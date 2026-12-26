import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, useReducedMotion } from 'framer-motion'
import Icon from '../../../ui/Icon'
import Price from '../../Price'
import RollingPrice from '../../RollingPrice'
import AboutStore from '../AboutStore'
import { OpenStatus, StorefrontTools } from '../ThemeShared'
import { directionFor } from '../../../../i18n/languages'
import { useVerticalT } from '../../../../hooks/useVerticalT'
import { useActiveTabInView } from '../../../../hooks/useActiveTabInView'
import { useShutter } from '../../../../hooks/useShutter'
import { useTradeMotion } from '../../../../hooks/useTradeMotion'
import { featureCount, shadesOf, tradeLayout } from '../../../../utils/trade'
import { itemState } from '../../../../utils/itemState'
import { focusPosition } from '../../../../utils/coverFocus'
import { leaveFrom } from '../../../../utils/photoFlight'
import { saleItems, stageItems } from '../../../../utils/vitrine'
import './trade.css'

/**
 * What the designs made for one trade have in common: cosmetics, perfume,
 * clothes, phones and the rest, one file each beside this one.
 *
 * Each opens on an object from its own trade — a powder compact, a claw
 * machine, a book — that waits closed while the products load, then opens on
 * them. Down the page, category names are written in that trade's way, photos
 * are cut to its shapes, and its things stand at alternating sides, working as
 * the page scrolls. All of it is painted in the merchant's own colour.
 *
 * A design is one makeTrade({...}) and a stylesheet scoped to its class:
 *   Stage    the object, built around <Window> and <Choices>
 *   Mark     what is drawn behind a category's name (carries data-tr-mark)
 *   art      its drawings: { name: { box, wide, draw } }; see .tr-move in trade.css
 *   stands   the two drawings either side of the object
 *   props    the drawings beside the category names, in turn
 *   runner   the small drawing that goes down the page's edge with the scroll
 *   layouts  how categories are laid out, in turn: 'sides' | 'rail'
 *   Bought   optional: drawn over a photo when it is added to the cart
 */
const ADVANCE_MS = 4200
const MAX_ADVANCES = 8
const CHOICES = 5
const SWIPE_PX = 36

const hasOptions = (item) => Boolean(item.variants?.length || item.attributes?.length)

function Photo({ item, lazy = false }) {
  const { cover, focus } = itemState(item)
  return cover ? (
    <img src={cover} alt="" draggable="false" loading={lazy ? 'lazy' : undefined} decoding="async" style={{ objectPosition: focusPosition(focus) }} />
  ) : (
    <b aria-hidden="true" className="tr-letter tr-display">{item.name.charAt(0)}</b>
  )
}

function Shades({ item }) {
  const { shades, more } = shadesOf(item)
  if (!shades.length) return null
  // The product sheet names them; here they are colour at a glance.
  return (
    <span aria-hidden="true" className="tr-shades">
      {shades.map((hex) => (
        <i key={hex} style={{ background: hex }} />
      ))}
      {more > 0 && <b dir="ltr">+{more}</b>}
    </span>
  )
}

/** One of a design's drawings, working as it crosses the screen. */
function Drawing({ art }) {
  return <svg viewBox={art.box}>{art.draw}</svg>
}

function Prop({ art, className = '' }) {
  return (
    <span aria-hidden="true" data-tr-prop="" className={`tr-prop ${art.wide ? 'is-wide' : ''} ${className}`}>
      <Drawing art={art} />
    </span>
  )
}

/* ── The object on the first screen ───────────────────────────────────── */

/** The product on show: swipe for the next one, press to open it. */
export function Window({ items, active, current, opened, onStep, onOpen, onTouch, className = '', children }) {
  const { i18n } = useTranslation()
  const sign = directionFor(i18n.language) === 'rtl' ? -1 : 1
  const press = useRef(null)
  const swiped = useRef(false)

  // The object leans with the finger.
  const lean = (target, dx) =>
    target.closest('.tr-stage')?.style.setProperty('--lean', `${Math.max(-24, Math.min(24, dx / 5)).toFixed(1)}deg`)
  const onPointerMove = (event) => {
    if (press.current == null) return
    const dx = event.clientX - press.current
    if (!swiped.current) {
      if (Math.abs(dx) < 8) return
      swiped.current = true
      onTouch()
      event.currentTarget.setPointerCapture?.(event.pointerId)
    }
    lean(event.currentTarget, dx)
  }
  const onPointerEnd = (event) => {
    if (press.current == null) return
    const dx = event.clientX - press.current
    press.current = null
    lean(event.currentTarget, 0)
    if (swiped.current && event.type === 'pointerup' && Math.abs(dx) > SWIPE_PX) onStep(dx * sign < 0 ? 1 : -1)
  }

  return (
    <button
      type="button"
      tabIndex={opened && current ? 0 : -1}
      aria-label={current?.name}
      className={`tr-window ${className}`}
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
        if (!current || (swiped.current && event.detail)) return
        leaveFrom(event.currentTarget.querySelector('.is-shown img'))
        onOpen(current)
      }}
    >
      {items.map((item, index) => (
        <span
          key={item.id}
          className={`tr-reflection ${index === active ? 'is-shown' : ''}`}
          style={{ '--from': Math.sign(index - active) * sign }}
        >
          <Photo item={item} />
        </span>
      ))}
      <span key={current?.id} aria-hidden="true" className="tr-glint" />
      {children}
    </button>
  )
}

/** The products to choose from, small. */
export function Choices({ items, active, opened, onPick, className = '' }) {
  const { t } = useVerticalT()
  return (
    <div role="group" aria-label={t('public.vitrine.stage')} className={`tr-choices ${className}`}>
      {items.map((item, index) => (
        <button
          key={item.id}
          type="button"
          tabIndex={opened ? 0 : -1}
          aria-label={item.name}
          aria-pressed={index === active}
          onClick={() => onPick(index)}
          className="tr-choice"
          style={{ '--i': index, '--off': index - (items.length - 1) / 2, '--rise': Math.abs(index - (items.length - 1) / 2) }}
        >
          <Photo item={item} />
        </button>
      ))}
    </div>
  )
}

/** The store's logo, or its initial, for the outside of a closed object. */
export function Crest({ logo, name }) {
  return logo ? <img src={logo} alt="" className="tr-crest" /> : <b className="tr-crest tr-display">{name.charAt(0)}</b>
}

function TradeHeader({
  design,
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
  useTradeMotion(ref)
  const { Stage, art, stands } = design
  const { items, start } = useMemo(() => stageItems(categories, CHOICES), [categories])
  const door = useShutter(items[start], reduceMotion)
  const opened = door !== 'closed' && items.length > 0
  // `turn` counts the changes, so an object can act each one out.
  const [{ picked, turn }, setShown] = useState({ picked: null, turn: 0 })
  const [touched, setTouched] = useState(false)
  const active = Math.min(picked ?? Math.max(0, start), Math.max(0, items.length - 1))
  const current = items[active]
  const showing = !searchOpen && (items.length > 0 || menuLoading)

  const show = (index) => {
    setTouched(true)
    if (index !== active) setShown({ picked: index, turn: turn + 1 })
  }

  // The object goes round the products by itself for a while, until touched.
  useEffect(() => {
    if (door !== 'open' || !showing || reduceMotion || touched || items.length < 2) return undefined
    let count = 0
    const timer = window.setInterval(() => {
      if (document.hidden || window.scrollY > window.innerHeight * 0.7) return
      count += 1
      if (count >= MAX_ADVANCES) window.clearInterval(timer)
      setShown((from) => ({ picked: ((from.picked ?? start) + 1) % items.length, turn: from.turn + 1 }))
    }, ADVANCE_MS)
    return () => window.clearInterval(timer)
  }, [door, showing, reduceMotion, touched, items.length, start])

  const add = () => {
    leaveFrom(ref.current?.querySelector('.tr-reflection.is-shown img'))
    onQuickAdd(current)
  }

  return (
    <header ref={ref} className="sf-header tr-header">
      <div className="tr-topbar">
        <div className="flex min-w-0 items-center gap-3">
          {profile.logo && <img src={profile.logo} alt="" decoding="async" className="v-logo" />}
          <OpenStatus isOpen={isOpen} className="tr-status" />
        </div>
        <StorefrontTools searchOpen={searchOpen} onToggleSearch={onToggleSearch} />
      </div>

      <div data-tr-prop="away" className={`tr-hero ${showing ? '' : 'is-bare'}`}>
        <h1 dir="auto" className={`tr-name tr-display ${businessName.length > 12 ? 'is-long' : ''}`}>
          {businessName}
        </h1>
        {showing && (
          <>
            <div className={`tr-stage ${opened ? 'is-ready' : ''}`} data-turn={turn ? turn % 2 : undefined}>
              <Prop art={art[stands[0]]} className="is-start" />
              <Prop art={art[stands[1]]} className="is-end" />
              <Stage
                items={items}
                active={active}
                current={current}
                opened={opened}
                logo={profile.logo}
                name={businessName}
                onPick={show}
                onStep={(by) => show((active + by + items.length) % items.length)}
                onOpen={onOpen}
                onTouch={() => setTouched(true)}
              />
            </div>
            <div className={`tr-caption ${opened ? '' : 'is-waiting'}`}>
              {current && (
                <>
                  <div className="min-w-0">
                    <motion.p
                      key={current.id}
                      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      dir="auto"
                      className="tr-caption-name tr-display line-clamp-2"
                    >
                      {current.name}
                    </motion.p>
                    <p className="tr-price">
                      <RollingPrice value={current.price} currency={current.currency} className="price-text" />
                      {itemState(current).hasDiscount && (
                        <Price value={itemState(current).originalPrice} currency={current.currency} className="v-was" />
                      )}
                    </p>
                    <Shades item={current} />
                  </div>
                  <button type="button" onClick={add} className="tr-buy">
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

function TradeCategoryNav({ categories, activeId, onSelect }) {
  const barRef = useActiveTabInView(activeId)
  const reduceMotion = useReducedMotion()
  return (
    <nav className="sf-category-nav tr-nav">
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
              className={`tr-nav-item tr-display ${active ? 'is-active' : ''}`}
            >
              {/* One mark that slides between the categories. */}
              {active && (
                <motion.span
                  layoutId="tr-nav-mark"
                  aria-hidden="true"
                  className="tr-nav-mark"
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

function Product({ item, look, Bought, charm, scrubbed, onOpen, onQuickAdd }) {
  const { t } = useVerticalT()
  const [added, setAdded] = useState(false)
  const { blocked, status, originalPrice, hasDiscount, discountPct } = itemState(item)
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
    <div data-shop-card="" data-tr-prop={scrubbed ? 'item' : undefined} className={`tr-item tr-${look} ${blocked ? 'is-blocked' : ''}`}>
      <button type="button" onClick={() => onOpen(item)} aria-label={item.name} className="tr-open" />
      <div className="tr-frame">
        <div data-shop-photo className="tr-photo">
          <Photo item={item} lazy />
          {hasDiscount && !blocked && (
            <span data-shop-tag="wide" className="tr-discount tr-display">
              <bdi dir="ltr">-{discountPct}%</bdi>
            </span>
          )}
          {status && (
            <span className="tr-state">{status === 'unavailable' ? t('public.unavailable') : t('public.outOfStock')}</span>
          )}
          {look !== 'round' && (
            <span aria-hidden="true" className="tr-veil">
              <i />
              <i />
            </span>
          )}
          {added && (Bought ? <Bought /> : <i aria-hidden="true" className="tr-bought" />)}
        </div>
        {charm && (
          <span aria-hidden="true" className="tr-charm">
            <Drawing art={charm} />
          </span>
        )}
        {!blocked && !feature && (
          <button
            type="button"
            data-shop-add
            onClick={add}
            aria-label={t('public.quickAdd', { name: item.name })}
            className={`tr-add ${added ? 'is-added' : ''}`}
          >
            <Icon name={added ? 'check' : 'plus'} className="h-5 w-5" />
          </button>
        )}
      </div>
      <div className="tr-text">
        {item.brand && <span className="tr-brand">{item.brand}</span>}
        <h4 className={`tr-item-name line-clamp-2 ${feature ? 'tr-display' : ''}`}>{item.name}</h4>
        {feature && item.description && <p dir="auto" className="tr-about line-clamp-3">{item.description}</p>}
        <Shades item={item} />
        <p className="tr-price">
          <Price value={item.price} currency={item.currency} className="price-text" />
          {hasDiscount && <Price value={originalPrice} currency={item.currency} className="v-was" />}
        </p>
        {feature && !blocked && (
          <button type="button" data-shop-add onClick={add} aria-label={t('public.quickAdd', { name: item.name })} className="tr-buy">
            <Icon name={added ? 'check' : 'plus'} className="h-5 w-5" />
            {t('public.add')}
          </button>
        )}
      </div>
    </div>
  )
}

const PARADE_LENGTH = 14

/** Between categories: their names and the trade's things go by as you scroll. */
function Parade({ names, art, props, back }) {
  return (
    <div aria-hidden="true" className={`tr-parade tr-display ${back ? 'is-back' : ''}`}>
      <div data-tr-prop="band" className="tr-parade-row">
        {Array.from({ length: PARADE_LENGTH }, (_, at) => (
          <Fragment key={at}>
            <b className={at % 2 ? 'is-solid' : ''}>{names[at % names.length]}</b>
            <span className={`tr-prop ${art[props[at % props.length]].wide ? 'is-wide' : ''}`}>
              <Drawing art={art[props[at % props.length]]} />
            </span>
          </Fragment>
        ))}
      </div>
    </div>
  )
}

function TradeMenu({ design, categories, onOpen, onQuickAdd, searching }) {
  const { t } = useVerticalT()
  const ref = useRef(null)
  useTradeMotion(ref)
  const { Mark, Bought, art, props, layouts, runner } = design
  const sale = useMemo(() => (searching ? [] : saleItems(categories)), [categories, searching])
  const names = searching ? [] : categories.filter((category) => category.items.length).map((category) => category.name)
  // A row to swipe comes in as one; anywhere else each product has its own turn.
  const product = (look, { inRow = false, from = 0 } = {}) => (item, at) => (
    <Product
      key={item.id}
      item={item}
      look={look}
      Bought={Bought}
      charm={look === 'feature' ? art[props[(from + at + 1) % props.length]] : null}
      scrubbed={!inRow && !searching}
      onOpen={onOpen}
      onQuickAdd={onQuickAdd}
    />
  )
  return (
    <div ref={ref} className="tr-menu">
      {!searching && (
        <span aria-hidden="true" data-tr-prop="page" className="tr-thread">
          <i />
          <span className="tr-runner">
            <Drawing art={runner} />
          </span>
        </span>
      )}
      {sale.length >= 2 && (
        <section data-tr-prop="row" className="tr-sale">
          <i aria-hidden="true" className="tr-cloth" />
          <h3 data-shop-title className="tr-title tr-display">{t('public.vitrine.sale')}</h3>
          <div className="v-rail tr-rail scrollbar-hide">{sale.slice(0, 10).map(product('round', { inRow: true }))}</div>
        </section>
      )}
      {categories.map((category, index) => {
        // The menu loads in pages, so a category can be here before its items.
        if (!category.items.length) return null
        const layout = tradeLayout(layouts, index, category.items.length, searching)
        const features = layout === 'sides' ? featureCount(category.items.length) : 0
        const rest = category.items.slice(features)
        return (
          <Fragment key={category.id}>
            {index % 2 === 1 && names.length > 1 && <Parade names={names} art={art} props={props} back={index % 4 === 3} />}
            <section id={`category-${category.id}`} className={`tr-section ${index % 2 ? 'is-flipped' : ''}`}>
            <div className="tr-head">
              <h3 data-tr-title="" className="tr-title tr-display">
                <Mark />
                <span>
                  {category.name.split(/\s+/).map((word, at) => (
                    <b key={`${word}-${at}`}>{word} </b>
                  ))}
                </span>
              </h3>
              {!searching && <Prop art={art[props[index % props.length]]} />}
            </div>
            {layout === 'rail' ? (
              <div data-tr-prop={searching ? undefined : 'row'} className="v-rail tr-rail tr-hang scrollbar-hide">
                {rest.map(product('card', { inRow: true }))}
              </div>
            ) : (
              // On a wide screen a pair left over stands beside the features.
              <div className={features > 0 && rest.length === 2 ? 'tr-body is-split' : 'tr-body'}>
                {features > 0 && (
                  <div className="tr-features" data-count={features}>
                    {category.items.slice(0, features).map(product('feature', { from: index }))}
                  </div>
                )}
                {rest.length > 0 && <div className="tr-grid">{rest.map(product('card'))}</div>}
              </div>
            )}
            </section>
          </Fragment>
        )
      })}
    </div>
  )
}

/** A storefront design's three parts, as pages/public/PublicMenu.jsx wears them. */
export function makeTrade(design) {
  return {
    Header: (props) => <TradeHeader design={design} {...props} />,
    CategoryNav: TradeCategoryNav,
    Menu: (props) => <TradeMenu design={design} {...props} />,
  }
}
