import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import Icon from '../../ui/Icon'
import Price from '../Price'
import SocialLinks from '../SocialLinks'
import { OpenStatus, StorefrontTools } from './ThemeShared'
import { directionFor } from '../../../i18n/languages'
import { useVerticalT } from '../../../hooks/useVerticalT'
import { useActiveTabInView } from '../../../hooks/useActiveTabInView'
import { itemState } from '../../../utils/itemState'
import { focusPosition } from '../../../utils/coverFocus'
import { contactLinks } from '../../../utils/storefrontContact'
import { flyToCart } from '../../../utils/flyToCart'
import { ripple } from '../../../utils/clothEngine'
import { nameLines, saleItems, sectionLayout, stageItems } from '../../../utils/vitrine'

/**
 * "Vitrine" — the storefront as a shop window, and the default design.
 *
 * Everything stands in front of one sheet of living satin (ClothBackground)
 * that runs behind the whole page, moves with every touch, and takes the colour
 * of whichever product is being looked at. On it: the store's name as large as
 * the screen allows, a stage of products the customer swipes through and can
 * buy from, then each category, its name drifting past behind its products.
 * Text on the cloth is --cloth-ink; products sit on plain plates. Styling lives
 * in index.css under .sf-theme-vitrine.
 */

const EASE = [0.22, 1, 0.36, 1]
const ADVANCE_MS = 3800
// The stage moves by itself for about one visit of every product, then rests.
const MAX_ADVANCES = 8
const DRAG_START_PX = 7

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

function cardTransform(offset, sign) {
  const distance = Math.abs(offset)
  // Neighbours stand close; those further out tuck in behind them.
  const spread = Math.sign(offset) * (distance <= 1 ? distance * 0.78 : 0.78 + (distance - 1) * 0.52)
  const turn = Math.max(-1, Math.min(1, offset)) * -26
  return `translateX(calc(var(--v-card) * ${sign * spread})) translateZ(${-120 * distance}px) rotateY(${sign * turn}deg)`
}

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

  // The products wait below as one pile, then are thrown out across the stage
  // on a wave.
  useEffect(() => {
    if (!open) return undefined
    const timer = window.setTimeout(() => {
      setDealt(true)
      const box = stageRef.current?.getBoundingClientRect()
      if (box) ripple(box.left + box.width / 2, box.top + box.height / 2, 0.75)
    }, reduceMotion ? 0 : 120)
    return () => window.clearTimeout(timer)
  }, [open, reduceMotion])

  useEffect(() => {
    if (!open || reduceMotion || touched || items.length < 3) return undefined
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
  }, [open, reduceMotion, touched, items.length, last])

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

  const add = () => {
    onQuickAdd(current)
    if (!hasOptions(current)) flyToCart(stageRef.current?.querySelector('.v-stage-card.is-active img'))
  }

  return (
    <div className="v-stage-wrap" data-cloth-src={itemState(current).cover || undefined}>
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
                if (isActive) onOpen(item)
                else go(index)
              }}
              className={`v-stage-card ${isActive ? 'is-active' : ''}`}
              style={{
                transform: dealt
                  ? cardTransform(offset, sign)
                  : `translateY(70%) rotate(${(index - start) * 9}deg) scale(.5)`,
                opacity: dealt ? Math.max(0, Math.min(1, 3 - distance)) : 0,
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
        <motion.div
          key={current.id}
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="min-w-0"
        >
          <p dir="auto" className="v-caption-name v-display line-clamp-1">{current.name}</p>
          <p className="v-caption-price">
            <Price value={current.price} currency={current.currency} />
            {hasDiscount && <Price value={originalPrice} currency={current.currency} className="v-was" />}
          </p>
        </motion.div>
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

/** Resolves once a photo can be painted, or after `limit` ms on a slow line. */
function whenPainted(src, limit = 1600) {
  if (!src) return Promise.resolve()
  const image = new Image()
  image.src = src
  return Promise.race([
    image.decode().catch(() => {}),
    new Promise((resolve) => {
      window.setTimeout(resolve, limit)
    }),
  ])
}

/** True once the lead product can be shown, photo and all. Stays true. */
function useReady(leadItem) {
  const [ready, setReady] = useState(false)
  const found = Boolean(leadItem)
  const cover = leadItem ? itemState(leadItem).cover : null
  useEffect(() => {
    if (ready || !found) return undefined
    let gone = false
    whenPainted(cover).then(() => !gone && setReady(true))
    return () => {
      gone = true
    }
  }, [ready, found, cover])
  return ready
}

/** Marks each card and heading as it is scrolled to, for its entrance (index.css). */
function useEntrances(watch) {
  const ref = useRef(null)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue
          target.dataset.seen = ''
          observer.unobserve(target)
        }
      },
      { rootMargin: '0px 0px -6% 0px' },
    )
    ref.current?.querySelectorAll('.v-card:not([data-seen]), .v-title:not([data-seen])').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [watch])
  return ref
}

/** The photo a section dyes the cloth with (see ClothBackground). */
const clothSrc = (items) => items.map((item) => itemState(item).cover).find(Boolean) || undefined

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
  const ready = useReady(items[start])
  const links = contactLinks(profile)
  const hasSocial = Object.values(profile.socialLinks || {}).some(Boolean)
  const rated = reviewsEnabled && reviewCount > 0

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
                open={ready}
                onOpen={onOpen}
                onQuickAdd={onQuickAdd}
              />
            ) : (
              <StagePlaceholder />
            )}
          </div>
        )}
      </div>

      {!searchOpen && (profile.description || links.length > 0 || hasSocial || rated) && (
        <div className="v-about">
          {profile.description && (
            <button type="button" onClick={onAbout} dir="auto" className="v-about-text line-clamp-3">
              {profile.description}
            </button>
          )}
          <div className="v-about-links">
            {rated && (
              <span className="v-link">
                <Icon name="star" className="h-4 w-4" />
                <b>{avgRating.toFixed(1)}</b> ({reviewCount})
              </span>
            )}
            {links.map((link) => {
              const content = (
                <>
                  <Icon name={link.icon} className="h-4 w-4 shrink-0" />
                  <span dir={link.ltr ? 'ltr' : undefined}>{link.label}</span>
                </>
              )
              return link.href ? (
                <a key={link.key} href={link.href} target="_blank" rel="noopener noreferrer" className="v-link">
                  {content}
                </a>
              ) : (
                <span key={link.key} className="v-link">
                  {content}
                </span>
              )
            })}
            {hasSocial && <SocialLinks links={profile.socialLinks} />}
          </div>
        </div>
      )}
    </header>
  )
}

/* ── Category navigation ──────────────────────────────────────────────── */

export function VitrineCategoryNav({ categories, activeId, onSelect }) {
  const reduceMotion = useReducedMotion()
  const barRef = useActiveTabInView(activeId)
  return (
    // layoutRoot / layoutScroll: the pill is measured within the bar, which is
    // pinned to the screen and scrolls sideways by itself.
    <motion.nav layoutRoot className="sf-category-nav v-nav">
      <motion.div layoutScroll ref={barRef} className="scrollbar-hide v-nav-row">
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
              {active && (
                <motion.span
                  layoutId="v-nav-pill"
                  aria-hidden="true"
                  className="v-nav-pill"
                  transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              {category.image && (
                <img src={category.image} alt="" loading="lazy" decoding="async" style={{ objectPosition: focusPosition(category.imageFocus) }} />
              )}
              <span className="relative">{category.name}</span>
            </button>
          )
        })}
      </motion.div>
    </motion.nav>
  )
}

/* ── Products ─────────────────────────────────────────────────────────── */

function Discount({ pct }) {
  return (
    <span className="v-discount v-display">
      <bdi dir="ltr">-{pct}%</bdi>
    </span>
  )
}

function ProductCard({ item, onOpen, onQuickAdd, lead = false }) {
  const { t } = useVerticalT()
  const photoRef = useRef(null)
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
    flyToCart(photoRef.current)
  }

  return (
    <div className={`v-card ${lead ? 'is-lead' : ''} ${blocked ? 'is-blocked' : ''}`}>
      <button type="button" onClick={() => onOpen(item)} aria-label={item.name} className="v-card-open" />
      <div className="v-photo">
        {cover ? (
          <img ref={photoRef} src={cover} alt="" loading="lazy" decoding="async" style={{ objectPosition: focusPosition(focus) }} />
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

/** A section's name, running past behind its products. */
function Drift({ text }) {
  return (
    <span aria-hidden="true" className="v-drift v-display">
      <span>{`${text}  `.repeat(6)}</span>
    </span>
  )
}

export function VitrineMenu({ categories, onOpen, onQuickAdd, searching }) {
  const { t } = useVerticalT()
  const sale = useMemo(() => (searching ? [] : saleItems(categories)), [categories, searching])
  const ref = useEntrances(categories)
  return (
    <div ref={ref} className="v-menu">
      {sale.length >= 2 && (
        <section className="v-section" data-cloth-src={clothSrc(sale)}>
          <Drift text={t('public.vitrine.sale')} />
          <h3 className="v-title v-display">{t('public.vitrine.sale')}</h3>
          <Products items={sale.slice(0, 10)} layout="rail" onOpen={onOpen} onQuickAdd={onQuickAdd} />
        </section>
      )}
      {categories.map((category, index) =>
        // The menu loads in pages, so a category can be here before its items.
        category.items.length ? (
          <section
            key={category.id}
            id={`category-${category.id}`}
            className="v-section"
            data-cloth-src={searching ? undefined : clothSrc(category.items)}
          >
            {!searching && <Drift text={category.name} />}
            <h3 className="v-title v-display">{category.name}</h3>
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
