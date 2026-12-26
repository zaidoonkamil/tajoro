import { ripple } from './clothEngine.js'

/**
 * Send a copy of a product's photo from its card into the cart button, so the
 * customer sees where the thing they tapped went. Decoration only: does nothing
 * without a photo, a cart button on screen, or when motion is reduced.
 */
export function flyToCart(photo) {
  const target = document.querySelector('[data-cart-button]')
  if (!photo || !target || !photo.animate) return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

  const from = photo.getBoundingClientRect()
  const to = target.getBoundingClientRect()
  if (!from.width || !to.width) return

  const ghost = photo.cloneNode()
  ghost.removeAttribute('loading')
  Object.assign(ghost.style, {
    position: 'fixed',
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    objectFit: 'cover',
    borderRadius: '20px',
    zIndex: '70',
    pointerEvents: 'none',
    margin: '0',
    transform: 'none',
  })
  document.body.appendChild(ghost)

  const dx = to.left + to.width / 2 - (from.left + from.width / 2)
  const dy = to.top + to.height / 2 - (from.top + from.height / 2)
  const flight = ghost.animate(
    [
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 70}px) scale(.55) rotate(-8deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.08) rotate(6deg)`, opacity: 0.5 },
    ],
    { duration: 620, easing: 'cubic-bezier(.45, 0, .3, 1)' },
  )
  const land = () => {
    ghost.remove()
    ripple(to.left + to.width / 2, to.top + to.height / 2, 0.6)
    target.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }],
      { duration: 280, easing: 'cubic-bezier(.22, 1, .36, 1)' },
    )
  }
  flight.onfinish = land
  flight.oncancel = () => ghost.remove()
}
