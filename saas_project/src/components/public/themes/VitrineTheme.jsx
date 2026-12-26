import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import Icon from '../../ui/Icon'
import Price from '../Price'
import RollingPrice from '../RollingPrice'
import AboutStore from './AboutStore'
import { OpenStatus, StorefrontTools } from './ThemeShared'
import { directionFor } from '../../../i18n/languages'
import { useVerticalT } from '../../../hooks/useVerticalT'
import { useActiveTabInView } from '../../../hooks/useActiveTabInView'
import { useShutter } from '../../../hooks/useShutter'
import { itemState } from '../../../utils/itemState'
import { focusPosition } from '../../../utils/coverFocus'
import { carouselPose, stagePose } from '../../../utils/liveMath'
import { leaveFrom } from '../../../utils/photoFlight'
import { nameLines, saleItems, sectionLayout, stageItems } from '../../../utils/vitrine'

/**
 * "Vitrine" — the storefront as a shop window, and the default design.
 *
 * The first screen is the store's own colour with its name set as large as the
 * screen allows. A shop shutter covers the window while the products load, then
 * rolls up on them: a stage the customer swipes through and can buy from. Below, the page goes
 * quiet: large photos, plain surfaces, and a layout that changes from one
 * category to the next. Styling lives in index.css under .sf-theme-vitrine.
 *
 * Products behave like things in a real shop: they ride a carousel into place,
 * are dealt onto the page, carry tags that swing, and drop into the bag. That
 * is shared by every design: see hooks/useShopMotion.js.
 */

const EASE = [0.22, 1, 0.36, 1]
const ADVANCE_MS = 3800
// The stage moves by itself for about one visit of every product, then rests.
const MAX_ADVANCES = 8
const DRAG_START_PX = 7
const CAROUSEL_MS = 2100

const hasOptions = (item) => Boolean(item.variants?.length || item.attributes?.length)

/* ── The name, fitted to the width ────────────────────────────────────── */

/** How far a line's ink hangs below its box, in px: the dots of a final ي or ج. */
function inkBelow(line) {
  const style = getComputedStyle(line)
  const pen = document.createElement('canvas').getContext('2d')
  pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  const ink = pen.measureText(line.textContent)
  const box = parseFloat(style.lineHeight)
  const baseline = (box + ink.fontBoundingBoxAscent - ink.fontBoundingBoxDescent) / 2
  return Math.max(0, baseline + ink.actualBoundingBoxDescent - box) || 0
}

function FittedName({ name }) {
  const ref = useRef(null)
  const lines = useMemo(() => nameLines(name), [name])

  useLayoutEffect(() => {
    const box = ref.current
    if (!box) return undefined
    const fit = () => {
      const width = box.clientWidth
      // Leave room for the products on a short screen.
      const tallest = Math.min(window.innerHeight * (lines.length > 1 ? 0.13 : 0.25), 300)
      for (const line of box.children) {
        line.style.fontSize = '100px'
        const natural = line.getBoundingClientRect().width || line.scrollWidth
        line.style.fontSize = `${Math.max(28, Math.min((width / natural) * 100 * 0.985, tallest))}px`
      }
      // The products stand below the last line's ink, not just its box.
      box.style.paddingBottom = `${Math.ceil(inkBelow(box.lastElementChild))}px`
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    // The display font arrives after first paint and has its own widths. Its
    // stylesheet may itself still be loading, so listen as well as look.
    let gone = false
    const refit = () => !gone && fit()
    document.fonts?.ready.then(refit)
    document.fonts?.addEventListener?.('loadingdone', refit)
    return () => {
      gone = true
      observer.disconnect()
      document.fonts?.removeEventListener?.('loadingdone', refit)
    }
  }, [lines])

  return (
    <h1 ref={ref} dir="auto" aria-label={name} className="v-name v-display">
      {lines.map((line) => (
        <span key={line} aria-hidden="true">
          {line}
        </span>
      ))}
    </h1>
  )
}

/* ── The stage ────────────────────────────────────────────────────────── */

const poseTransform = ({ x, z, turn, rise = 0 }, sign) =>
  `translateX(calc(var(--v-card) * ${sign * x})) translateY(${rise}%) translateZ(${z}px) rotateY(${sign * turn}deg)`
const cardTransform = (offset, sign) => poseTransform(stagePose(offset), sign)

function Stage({ items, start, open, onOpen, onQuickAdd }) {
  const { t } = useVerticalT()
  const { i18n } = useTranslation()
  const reduceMotion = useReducedMotion()
  const sign = directionFor(i18n.language) === 'rtl' ? -1 : 1
  const [active, setActive] = useState(start)
  const [dealt, setDealt] = useState(false)
  // Fraction of a card the finger has moved the stage by; null when not dragging.
  const [drag, setDrag] = useState(null)
  const [touched, setTouched] = useState(false)
  const stageRef = useRef(null)
  const pointer = useRef(null)
  const dragged = useRef(false)
  const last = items.length - 1
  const current = items[Math.min(active, last)]
  const { originalPrice, hasDiscount } = itemState(current)

  // As the shutter clears them the products ride past on a carousel that slows
  // to a stop with the lead one in front. One or two can't make a carousel, so
  // they are dealt out from a pile instead. Frames go straight to the elements;
  // React takes over, from the same positions, once `dealt` is set.
  useEffect(() => {
    if (!open || dealt) return undefined
    if (reduceMotion || items.length < 3) {
      const timer = window.setTimeout(() => setDealt(true), reduceMotion ? 0 : 380)
      return () => window.clearTimeout(timer)
    }
    const stage = stageRef.current
    const cards = [...stage.querySelectorAll('.v-stage-card')]
    const width = cards[0].offsetWidth
    stage.classList.add('is-carousel')
    let began = 0
    let frame = 0
    const ride = (now) => {
      began ||= now
      const time = Math.min(1, (now - began) / CAROUSEL_MS)
      cards.forEach((card, index) => {
        const pose = carouselPose(index - start, cards.length, time, width)
        card.style.transform = poseTransform(pose, sign)
        card.style.opacity = pose.opacity
        card.style.zIndex = time < 1 ? Math.round(50 + pose.z / 20) : 50 - Math.abs(index - start) * 10
        card.querySelector('.v-stage-shade').style.opacity = pose.shade
      })
      if (time < 1) {
        frame = window.requestAnimationFrame(ride)
        return
      }
      stage.classList.remove('is-carousel')
      setDealt(true)
    }
    frame = window.requestAnimationFrame(ride)
    return () => window.cancelAnimationFrame(frame)
  }, [open, dealt, reduceMotion, items.length, start, sign])

  // Scrolling away, the products open like a hand of cards.
  useEffect(() => {
    if (reduceMotion) return undefined
    const stage = stageRef.current
    let frame = 0
    const sync = () => {
      frame = 0
      const box = stage.getBoundingClientRect()
      if (box.bottom < 0) return
      stage.style.setProperty('--fan', Math.max(0, Math.min(1, window.scrollY / (box.bottom + window.scrollY))).toFixed(3))
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(sync)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [reduceMotion])

  useEffect(() => {
    if (!dealt || reduceMotion || touched || items.length < 3) return undefined
    let step = 1
    let count = 0
    const timer = window.setInterval(() => {
      const box = stageRef.current?.getBoundingClientRect()
      if (document.hidden || !box || box.bottom < 120) return
      count += 1
      if (count >= MAX_ADVANCES) window.clearInterval(timer)
      setActive((from) => {
        if (from + step > last || from + step < 0) step = -step
        return from + step
      })
    }, ADVANCE_MS)
    return () => window.clearInterval(timer)
  }, [dealt, reduceMotion, touched, items.length, last])

  const go = (index) => {
    setTouched(true)
    setActive(Math.max(0, Math.min(last, index)))
  }

  const cardWidth = () => stageRef.current?.querySelector('.v-stage-card')?.offsetWidth || 240

  const onPointerDown = (event) => {
    if (event.button) return
    pointer.current = { x: event.clientX, at: event.timeStamp }
    dragged.current = false
  }
  const onPointerMove = (event) => {
    if (event.pointerType === 'mouse') {
      // The front photo leans a little towards the cursor.
      const box = event.currentTarget.getBoundingClientRect()
      event.currentTarget.style.setProperty('--px', ((event.clientX - box.left) / box.width - 0.5).toFixed(3))
      event.currentTarget.style.setProperty('--py', ((event.clientY - box.top) / box.height - 0.5).toFixed(3))
    }
    if (!pointer.current) return
    const dx = event.clientX - pointer.current.x
    if (!dragged.current) {
      if (Math.abs(dx) < DRAG_START_PX) return
      dragged.current = true
      setTouched(true)
      event.currentTarget.setPointerCapture?.(event.pointerId)
    }
    setDrag((-dx * sign) / (cardWidth() * 0.78))
  }
  const onPointerEnd = (event) => {
    const from = pointer.current
    pointer.current = null
    if (!from || !dragged.current) return
    const moved = (-(event.clientX - from.x) * sign) / (cardWidth() * 0.78)
    const quick = event.timeStamp - from.at < 260 && Math.abs(moved) > 0.12
    const target = quick ? active + Math.sign(moved) * Math.max(1, Math.round(Math.abs(moved))) : Math.round(active + moved)
    setDrag(null)
    setActive(Math.max(0, Math.min(last, target)))
  }

  const position = active + (drag ?? 0)

  const activePhoto = () => stageRef.current?.querySelector('.v-stage-card.is-active img')
  const add = () => {
    leaveFrom(activePhoto())
    onQuickAdd(current)
  }

  return (
    <div className="v-stage-wrap">
      <div
        ref={stageRef}
        role="group"
        aria-roledescription="carousel"
        aria-label={t('public.vitrine.stage')}
        data-solo={items.length === 1 || undefined}
        className={`v-stage ${drag != null ? 'is-dragging' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onMouseEnter={() => setTouched(true)}
        onFocus={() => setTouched(true)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') go(active + sign)
          if (event.key === 'ArrowLeft') go(active - sign)
        }}
      >
        {items.map((item, index) => {
          const offset = dealt ? index - position : 0
          const distance = Math.abs(offset)
          const isActive = index === active
          const { cover, focus, hasDiscount: onSale, discountPct } = itemState(item)
          return (
            <button
              key={item.id}
              type="button"
              tabIndex={isActive ? 0 : -1}
              aria-hidden={!isActive}
              aria-label={item.name}
              onClick={() => {
                // A swipe that ends over a card also fires a click.
                if (dragged.current) {
                  dragged.current = false
                  return
                }
                if (isActive) {
                  leaveFrom(activePhoto())
                  onOpen(item)
                } else go(index)
              }}
              className={`v-stage-card ${isActive ? 'is-active' : ''}`}
              style={{
                transform: dealt
                  ? cardTransform(offset, sign)
                  : `translateY(24%) rotate(${(index - start) * 5}deg) scale(.86)`,
                opacity: dealt ? Math.max(0, Math.min(1, 3 - distance)) : index === start ? 1 : 0,
                '--o': offset,
                zIndex: 50 - Math.round(distance * 10),
              }}
            >
              {cover ? (
                <img
                  src={cover}
                  alt=""
                  draggable="false"
                  decoding="async"
                  fetchPriority={index === start ? 'high' : 'auto'}
                  style={{ objectPosition: focusPosition(focus) }}
                />
              ) : (
                <span className="v-letter v-display">{item.name.charAt(0)}</span>
              )}
              <span aria-hidden="true" className="v-stage-shade" style={{ opacity: Math.min(0.5, distance * 0.28) }} />
              {onSale && <Discount pct={discountPct} />}
            </button>
          )
        })}
      </div>

      <div className="v-caption">
        <div className="min-w-0">
          <motion.p
            key={current.id}
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            dir="auto"
            className="v-caption-name v-display line-clamp-1"
          >
            {current.name}
          </motion.p>
          {/* Not keyed: the price counts from one product's to the next. */}
          <p className="v-caption-price">
            <RollingPrice value={current.price} currency={current.currency} />
            {hasDiscount && <Price value={originalPrice} currency={current.currency} className="v-was" />}
          </p>
        </div>
        <button type="button" onClick={add} className="v-buy">
          <Icon name="plus" className="h-5 w-5" />
          {t('public.add')}
        </button>
      </div>
    </div>
  )
}

function StagePlaceholder() {
  return (
    <div aria-hidden="true" className="v-stage-wrap">
      <div className="v-stage is-waiting">
        {[-1, 1, 0].map((offset) => (
          <span key={offset} className="v-stage-card" style={{ transform: cardTransform(offset, 1) }} />
        ))}
      </div>
      <div className="v-caption" />
    </div>
  )
}

export function VitrineHeader({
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
  const reduceMotion = useReducedMotion()
  const { scrollY } = useScroll()
  // Scrolling away, the name lags so the products pass in front of it.
  const drift = useTransform(scrollY, [0, 700], [0, reduceMotion ? 0 : 150])
  const { items, start } = useMemo(() => stageItems(categories), [categories])
  const shutter = useShutter(items[start], reduceMotion)

  return (
    <header className="sf-header v-header">
      <div className={`v-window ${!searchOpen && (items.length || menuLoading) ? '' : 'is-bare'}`}>
        <div className="v-topbar">
          <div className="flex min-w-0 items-center gap-3">
            {profile.logo && <img src={profile.logo} alt="" decoding="async" className="v-logo" />}
            <OpenStatus isOpen={isOpen} className="v-status" />
          </div>
          <StorefrontTools searchOpen={searchOpen} onToggleSearch={onToggleSearch} className="v-tools" />
        </div>
        {/* While searching the window steps aside, so the field and its results
            are what the customer sees. */}
        {searchOpen ? (
          <h1 dir="auto" className="v-name-small v-display">{businessName}</h1>
        ) : (
          <motion.div style={{ y: drift }} className="v-name-wrap">
            <FittedName name={businessName} />
          </motion.div>
        )}
        {!searchOpen && (items.length > 0 || menuLoading) && (
          <div className="v-stage-area">
            {items.length ? (
              <Stage
                key={items.map((item) => item.id).join()}
                items={items}
                start={start}
                open={shutter !== 'closed'}
                onOpen={onOpen}
                onQuickAdd={onQuickAdd}
              />
            ) : (
              <StagePlaceholder />
            )}
            {shutter !== 'open' && (
              <div aria-hidden="true" className={`v-shutter ${shutter === 'opening' ? 'is-opening' : ''}`}>
                <span />
              </div>
            )}
          </div>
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

export function VitrineCategoryNav({ categories, activeId, onSelect }) {
  const barRef = useActiveTabInView(activeId)
  const reduceMotion = useReducedMotion()
  return (
    <nav className="sf-category-nav v-nav">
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
              className={`v-nav-item v-display ${active ? 'is-active' : ''}`}
            >
              {/* One pill that slides between the categories. */}
              {active && (
                <motion.span
                  layoutId="v-nav-pill"
                  aria-hidden="true"
                  className="v-nav-pill"
                  transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 27 }}
                />
              )}
              {category.image && (
                <img src={category.image} alt="" loading="lazy" decoding="async" style={{ objectPosition: focusPosition(category.imageFocus) }} />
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

function Discount({ pct }) {
  return (
    <span data-shop-tag="wide" className="v-discount v-display">
      <bdi dir="ltr">-{pct}%</bdi>
    </span>
  )
}

function ProductCard({ item, onOpen, onQuickAdd, lead = false }) {
  const { t } = useVerticalT()
  const [added, setAdded] = useState(false)
  const { cover, focus, blocked, status, originalPrice, hasDiscount, discountPct } = itemState(item)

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
    <div data-shop-card={lead ? 'lead' : ''} className={`v-card ${lead ? 'is-lead' : ''} ${blocked ? 'is-blocked' : ''}`}>
      <button
        type="button"
        onClick={() => onOpen(item)}
        aria-label={item.name}
        className="v-card-open"
      />
      <div data-shop-photo className="v-photo">
        {cover ? (
          <img src={cover} alt="" loading="lazy" decoding="async" style={{ objectPosition: focusPosition(focus) }} />
        ) : (
          <span aria-hidden="true" className="v-letter v-display">{item.name.charAt(0)}</span>
        )}
        {hasDiscount && !blocked && <Discount pct={discountPct} />}
        {status && (
          <span className="v-state">{status === 'unavailable' ? t('public.unavailable') : t('public.outOfStock')}</span>
        )}
        {!blocked && (
          <button
            type="button"
            data-shop-add
            onClick={add}
            aria-label={t('public.quickAdd', { name: item.name })}
            className={`v-add ${added ? 'is-added' : ''}`}
          >
            <Icon name={added ? 'check' : 'plus'} className="h-5 w-5" />
          </button>
        )}
      </div>
      <div className="v-card-text">
        <h4 className="v-card-name line-clamp-2">
          {item.brand && <span className="v-brand">{item.brand} </span>}
          {item.name}
        </h4>
        <p className="v-price v-display">
          <Price value={item.price} currency={item.currency} className="price-text" />
          {hasDiscount && <Price value={originalPrice} currency={item.currency} className="v-was" />}
        </p>
      </div>
    </div>
  )
}

function Products({ items, layout, onOpen, onQuickAdd }) {
  return (
    <div
      className={layout === 'rail' ? 'v-rail scrollbar-hide' : `v-grid ${layout === 'lead' ? 'has-lead' : ''}`}
      // A category of two or three fills the row instead of leaving it half empty.
      data-few={layout === 'grid' && items.length < 4 ? items.length : undefined}
    >
      {items.map((item, index) => (
        <ProductCard
          key={item.id}
          item={item}
          lead={layout === 'lead' && index === 0}
          onOpen={onOpen}
          onQuickAdd={onQuickAdd}
        />
      ))}
    </div>
  )
}

export function VitrineMenu({ categories, onOpen, onQuickAdd, searching }) {
  const { t } = useVerticalT()
  const sale = useMemo(() => (searching ? [] : saleItems(categories)), [categories, searching])
  return (
    <div className="v-menu">
      {sale.length >= 2 && (
        <section className="v-sale">
          <h3 data-shop-title className="v-title v-display">{t('public.vitrine.sale')}</h3>
          <Products items={sale.slice(0, 10)} layout="rail" onOpen={onOpen} onQuickAdd={onQuickAdd} />
        </section>
      )}
      {categories.map((category, index) =>
        // The menu loads in pages, so a category can be here before its items.
        category.items.length ? (
          <section key={category.id} id={`category-${category.id}`} className="v-section">
            <h3 data-shop-title className="v-title v-display">{category.name}</h3>
            <Products
              items={category.items}
              layout={sectionLayout(index, category.items.length, searching)}
              onOpen={onOpen}
              onQuickAdd={onQuickAdd}
            />
          </section>
        ) : null,
      )}
    </div>
  )
}
