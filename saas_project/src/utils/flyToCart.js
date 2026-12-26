import { motionReduced, throwPaper } from './confetti'
import { throwPath } from './liveMath'

const FLIGHT_MS = 760

/**
 * Throw a copy of a product's photo from where it stands into the cart button:
 * it goes up, turns over and drops in, and the button takes the weight.
 * Decoration only: does nothing without a photo, a cart button on screen, or
 * when motion is reduced.
 */
export function flyToCart(photo) {
  const target = document.querySelector('[data-cart-button]')
  if (!photo || !target || !photo.animate || motionReduced()) return

  const from = photo.getBoundingClientRect()
  const to = target.getBoundingClientRect()
  if (!from.width || !to.width) return

  const ghost = photo.cloneNode()
  ghost.removeAttribute('loading')
  ghost.removeAttribute('class')
  // A square cut from the middle of the photo, so tall and wide ones fly alike.
  const size = Math.min(from.width, from.height, 260)
  Object.assign(ghost.style, {
    position: 'fixed',
    left: `${from.left + (from.width - size) / 2}px`,
    top: `${from.top + (from.height - size) / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    maxHeight: 'none',
    objectFit: 'cover',
    borderRadius: '22px',
    zIndex: '70',
    pointerEvents: 'none',
    margin: '0',
    transform: 'none',
    translate: 'none',
    scale: 'none',
    visibility: 'visible',
    boxShadow: '0 24px 40px -18px rgb(0 0 0 / .5)',
  })
  document.body.appendChild(ghost)

  const x = to.left + to.width / 2
  const y = to.top + to.height * 0.35
  const dx = x - (from.left + from.width / 2)
  const dy = y - (from.top + from.height / 2)
  const small = 44 / size
  const turn = dx < 0 ? -1 : 1
  const path = throwPath(dx, dy, 90).map((point) => ({
    offset: point.at,
    transform: `translate(${point.x}px, ${point.y}px) rotate(${turn * 360 * point.at}deg) scale(${1 + (small - 1) * Math.min(1, point.at * 1.25)})`,
  }))
  const flight = ghost.animate(path, { duration: FLIGHT_MS, easing: 'cubic-bezier(.3, 0, .75, 1)' })
  flight.onfinish = () => {
    ghost.remove()
    navigator.vibrate?.(14)
    throwPaper(x, to.top, { count: 14, power: 230, up: 260 })
    // Squash under the weight, then spring back.
    target.closest('.storefront-nav')?.animate(
      [
        { transform: 'none' },
        { transform: 'translateY(9px) scale(1.05, .86)', offset: 0.2 },
        { transform: 'translateY(-6px) scale(.97, 1.07)', offset: 0.48 },
        { transform: 'translateY(2px) scale(1.01, .98)', offset: 0.74 },
        { transform: 'none' },
      ],
      { duration: 520, easing: 'ease-out' },
    )
  }
  flight.oncancel = () => ghost.remove()
}
