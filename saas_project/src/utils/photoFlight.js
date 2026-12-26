/**
 * A product's photo travels between its card and the product sheet, so the
 * customer sees that what opened is the thing they touched. A press remembers
 * the card's photo with leaveFrom() (hooks/useShopMotion.js); the sheet asks for it with arriveAt() and sends
 * it home with returnFrom(). Every step gives up quietly, leaving the plain
 * sheet, when a photo is missing, slow or off screen.
 */
import { shopIsLive } from './confetti'

const EASE = 'cubic-bezier(.3, 1.18, .4, 1)'
let source = null

export function leaveFrom(photo) {
  source = photo ? { photo, src: photo.currentSrc || photo.src } : null
}

/** The photo of the product last pressed, if it is still on the page. */
export const pressedPhoto = () => (source?.photo.isConnected ? source.photo : null)

const onScreen = (box) =>
  box.width > 0 && box.bottom > 0 && box.top < window.innerHeight && box.right > 0 && box.left < window.innerWidth

/** The part of an object-contain image that the picture really covers. */
function pictureBox(image, box) {
  const scale = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight)
  const width = image.naturalWidth * scale
  const height = image.naturalHeight * scale
  return { left: box.left + (box.width - width) / 2, top: box.top + (box.height - height) / 2, width, height }
}

const frame = (box, radius) => ({
  left: `${box.left}px`,
  top: `${box.top}px`,
  width: `${box.width}px`,
  height: `${box.height}px`,
  borderRadius: radius,
})

function ghostOf(src, position) {
  const ghost = new Image()
  ghost.src = src
  ghost.alt = ''
  ghost.className = 'live-ghost'
  ghost.style.objectPosition = position
  document.body.appendChild(ghost)
  return ghost
}

/** Fly the remembered photo onto `image`. Returns a cancel function. */
export function arriveAt(image) {
  const from = source
  if (!from || !image || !shopIsLive()) return undefined
  const start = from.photo.getBoundingClientRect()
  if (!from.photo.isConnected || !onScreen(start)) return undefined
  const ghost = ghostOf(from.src, getComputedStyle(from.photo).objectPosition)
  Object.assign(ghost.style, frame(start, '20px'))
  image.style.visibility = 'hidden'
  let ended = false
  const end = () => {
    if (ended) return
    ended = true
    image.style.visibility = ''
    ghost.remove()
  }
  const slow = new Promise((resolve) => {
    window.setTimeout(resolve, 350)
  })
  Promise.race([image.decode().catch(() => {}), slow]).then(() => {
    if (ended) return
    if (!image.naturalWidth) {
      end()
      return
    }
    // The sheet is still sliding up: measure where it will stop.
    const sheet = image.closest('.product-sheet')
    const slide = sheet ? new DOMMatrix(getComputedStyle(sheet).transform).m42 : 0
    const box = image.getBoundingClientRect()
    const target = pictureBox(image, { left: box.left, top: box.top - slide, width: box.width, height: box.height })
    const flight = ghost.animate([frame(start, '20px'), frame(target, '24px 24px 0 0')], {
      duration: 520,
      easing: EASE,
      fill: 'forwards',
    })
    flight.onfinish = end
    flight.oncancel = end
  })
  return end
}

/** Shrink the sheet's photo back into the card it came from. */
export function returnFrom(image) {
  const home = source?.photo
  source = null
  if (!home?.isConnected || !image?.naturalWidth || !shopIsLive()) return
  const to = home.getBoundingClientRect()
  const from = image.getBoundingClientRect()
  if (!onScreen(to) || !onScreen(from)) return
  const start = pictureBox(image, from)
  const ghost = ghostOf(image.currentSrc || image.src, getComputedStyle(home).objectPosition)
  Object.assign(ghost.style, frame(start, '24px'))
  image.style.visibility = 'hidden'
  const flight = ghost.animate([frame(start, '24px'), frame(to, '20px')], {
    duration: 420,
    easing: 'cubic-bezier(.5, 0, .2, 1)',
    fill: 'forwards',
  })
  const end = () => {
    ghost.remove()
    image.style.visibility = ''
  }
  flight.onfinish = end
  flight.oncancel = end
}
