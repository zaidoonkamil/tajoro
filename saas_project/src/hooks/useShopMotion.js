import { useEffect } from 'react'
import { motionReduced, throwPaper } from '../utils/confetti'
import { dropFrame, onNextFrame } from '../utils/frameQueue'
import { swingStep } from '../utils/liveMath'
import { leaveFrom } from '../utils/photoFlight'

const PRESSABLE = 'button, a, [role="button"], label'
const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

/** Ink spreads from the finger across whatever was pressed. */
function spreadInk(target, x, y) {
  const box = target.getBoundingClientRect()
  // A backdrop is also a button; it isn't something to paint.
  if (!box.width || box.width * box.height > window.innerWidth * window.innerHeight * 0.45) return
  const layer = document.createElement('span')
  layer.className = 'live-ink'
  Object.assign(layer.style, {
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
    borderRadius: getComputedStyle(target).borderRadius,
  })
  const drop = document.createElement('i')
  const reach = Math.hypot(box.width, box.height)
  Object.assign(drop.style, { left: `${x - box.left - reach}px`, top: `${y - box.top - reach}px`, width: `${reach * 2}px`, height: `${reach * 2}px` })
  layer.appendChild(drop)
  document.body.appendChild(layer)
  drop.animate([{ transform: 'scale(0)', opacity: 0.45 }, { transform: 'scale(1)', opacity: 0 }], {
    duration: 520,
    easing: 'cubic-bezier(.2, .7, .3, 1)',
    fill: 'forwards',
  }).onfinish = () => layer.remove()
}

/**
 * Everything in the shop that answers scrolling and touch: price tags swing on
 * their strings, photos slide inside their frames, products are dealt onto the
 * page, rails turn as they pass, and each press gives under the finger.
 *
 * It knows nothing of any design, only these marks in its markup:
 *   data-shop-card    a product ("row" when it is a line of a list, "lead" when
 *                     it spans the page), dealt out on arrival
 *   data-shop-photo   the frame around its photo, which must clip
 *   data-shop-tag     its discount tag, hung from the photo's top edge; the
 *                     value ("small", "large", "wide") sets the string
 *   data-shop-add     its add button
 *   data-shop-title   a category heading
 *
 * Works on the DOM around `rootRef` directly, from one frame loop that runs only
 * while something moves. The page is complete without it: products are held back
 * only while <html data-live="shop"> is set here, and it is never set when
 * motion is reduced.
 */
export function useShopMotion(rootRef) {
  useEffect(() => {
    const root = rootRef.current?.closest('.public-storefront')
    if (!root || motionReduced() || !('IntersectionObserver' in window)) return undefined
    const html = document.documentElement
    html.dataset.live = 'shop'

    const cards = new Set()
    const tags = new Map()
    const titles = new Set()
    const rails = new Set()
    const known = new WeakSet()
    let queued = false
    let lastTime = 0
    let lastScroll = window.scrollY
    let velocity = 0

    const tick = (now) => {
      queued = false
      const dt = clamp((now - lastTime) / 1000, 0.001, 0.05)
      lastTime = now
      const scroll = window.scrollY
      velocity += ((scroll - lastScroll) / dt - velocity) * 0.35
      lastScroll = scroll
      const height = window.innerHeight
      const middle = window.innerWidth / 2

      // Read every position first; the writing waits for everyone's (utils/frameQueue.js).
      const cardBoxes = [...cards].map((card) => [card, card.parentElement.getBoundingClientRect()])
      const titleBoxes = [...titles].map((title) => [title, title.parentElement.getBoundingClientRect()])
      const railBoxes = [...rails].flatMap((rail) =>
        [...rail.children].map((card) => [card, card.offsetLeft + card.offsetWidth / 2 - rail.scrollLeft - rail.offsetLeft + rail.getBoundingClientRect().left]),
      )

      return () => {
        for (const [photo, box] of cardBoxes) {
          const at = clamp((box.top + box.height / 2 - height / 2) / height, -0.75, 0.75)
          photo.style.translate = `0 ${(at * -11).toFixed(2)}%`
        }
        // Turned less on a wide screen, where the end cards sit far from the middle.
        const railTurn = middle > 500 ? -13 : -24
        const side = document.documentElement.dir === 'rtl' ? 1 : -1
        for (const [title, box] of titleBoxes) {
          const at = clamp((box.top - height * 0.74) / (height * 0.26), 0, 1)
          title.style.translate = `${(side * at * at * 40).toFixed(2)}vw 0`
        }
        for (const [card, centre] of railBoxes) {
          const at = clamp((centre - middle) / Math.max(middle, 1), -1.3, 1.3)
          // The photo, not the card: snapping follows a card's transformed box, so
          // turning the card would move the rail, which would turn the card.
          const photo = card.querySelector('[data-shop-photo]')
          photo.style.rotate = `y ${(at * railTurn).toFixed(2)}deg`
          photo.style.scale = (1 - Math.abs(at) * 0.1).toFixed(3)
        }

        let swinging = false
        const push = clamp(velocity * 1.1, -2600, 2600)
        for (const [tag, state] of tags) {
          const next = swingStep(state, push * state.grip, dt, state.stiffness)
          state.angle = next.angle
          state.speed = next.speed
          tag.style.rotate = `${next.angle.toFixed(2)}deg`
          if (Math.abs(next.angle) > 0.15 || Math.abs(next.speed) > 2) swinging = true
        }
        if (swinging || Math.abs(velocity) > 4) wake()
      }
    }
    function wake() {
      if (queued) return
      // After a rest the clock starts again, so the pause isn't counted as speed.
      if (performance.now() - lastTime > 120) {
        lastTime = performance.now() - 16
        lastScroll = window.scrollY - clamp(window.scrollY - lastScroll, -60, 60)
        velocity = 0
      }
      queued = true
      onNextFrame(tick)
    }

    // Tags, photos, titles and rails are only worked on while on screen.
    const near = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (target.matches('[data-shop-tag]')) {
            if (isIntersecting && !tags.has(target)) {
              // Strings differ a little, so a row of tags never swings in step.
              const odd = tags.size % 3
              tags.set(target, { angle: 0, speed: odd ? 150 : -150, stiffness: 70 + odd * 26, grip: 1 - odd * 0.18 })
            } else if (!isIntersecting) {
              tags.delete(target)
            }
          } else {
            const group = target.matches('[data-shop-title]') ? titles : target.matches('.v-rail') ? rails : cards
            if (isIntersecting) group.add(target)
            else group.delete(target)
          }
        }
        wake()
      },
      { rootMargin: '12% 0px' },
    )
    // Products are dealt out once each, on arrival.
    const arrive = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue
          target.dataset.in = ''
          arrive.unobserve(target)
        }
      },
      { rootMargin: '0px 0px -6% 0px' },
    )
    const survey = () => {
      for (const element of root.querySelectorAll('[data-shop-tag], [data-shop-title], .v-rail, [data-shop-photo] > img:not(.v-rail *)')) {
        if (known.has(element)) continue
        known.add(element)
        near.observe(element)
      }
      for (const element of root.querySelectorAll('[data-shop-card]:not(.v-rail > *)')) {
        if (known.has(element)) continue
        known.add(element)
        arrive.observe(element)
      }
    }
    survey()
    // The menu loads in pages and search swaps it, so products come and go.
    const changes = new MutationObserver(survey)
    changes.observe(root, { childList: true, subtree: true })

    let leaning = null
    const straighten = () => {
      if (!leaning) return
      leaning.style.transform = ''
      leaning = null
    }
    const onDown = (event) => {
      straighten()
      // Not under the add button: it would slide out from beneath the finger.
      if (event.button || event.target.closest?.('[data-shop-add]')) return
      const photo = event.target.closest?.('[data-shop-card]')?.querySelector('[data-shop-photo]')
      if (!photo) return
      const box = photo.getBoundingClientRect()
      const x = clamp((event.clientX - box.left) / box.width - 0.5, -0.5, 0.5)
      const y = clamp((event.clientY - box.top) / box.height - 0.5, -0.5, 0.5)
      photo.style.transform = `perspective(700px) rotateX(${(-y * 22).toFixed(1)}deg) rotateY(${(x * 22).toFixed(1)}deg) scale(.955)`
      leaning = photo
      // Its tag feels the knock too.
      const tag = tags.get(event.target.closest('[data-shop-card]').querySelector('[data-shop-tag]'))
      if (tag) tag.speed += x < 0 ? 320 : -320
      wake()
    }
    const onClick = (event) => {
      // The photo pressed is the one that opens, or flies to the cart.
      if (root.contains(event.target)) {
        const from = event.target.closest('[data-shop-card], .public-carousel')
        leaveFrom(from?.querySelector('[data-shop-photo] > img, img[data-shop-slide="current"]'))
      }
      const target = event.target.closest?.(PRESSABLE)
      if (target?.disabled) return
      let { clientX: x, clientY: y } = event
      if (!event.detail) {
        // Pressed from the keyboard (or a label's echo): there is no finger.
        if (!target || event.target.matches?.('input')) return
        const box = target.getBoundingClientRect()
        x = box.left + box.width / 2
        y = box.top + box.height / 2
      }
      if (target) spreadInk(target, x, y)
      throwPaper(x, y, target ? { count: 9 } : { count: 6, power: 170, size: 6, life: 0.5 })
    }
    const onRailScroll = (event) => event.target.matches?.('.v-rail') && wake()

    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', wake)
    root.addEventListener('scroll', onRailScroll, { passive: true, capture: true })
    document.addEventListener('pointerdown', onDown, { passive: true })
    document.addEventListener('pointerup', straighten)
    document.addEventListener('pointercancel', straighten)
    document.addEventListener('click', onClick, true)
    wake()
    return () => {
      delete html.dataset.live
      dropFrame(tick)
      near.disconnect()
      arrive.disconnect()
      changes.disconnect()
      straighten()
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', wake)
      root.removeEventListener('scroll', onRailScroll, { capture: true })
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointerup', straighten)
      document.removeEventListener('pointercancel', straighten)
      document.removeEventListener('click', onClick, true)
    }
  }, [rootRef])
}
