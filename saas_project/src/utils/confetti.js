/**
 * Pieces of paper thrown from a point, drawn on one canvas over everything that
 * exists only while something is in the air. Decoration: never takes a tap, and
 * does nothing when motion is reduced.
 */
export const motionReduced = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

/** True on a storefront wearing the living design (set by useShopMotion). */
export const shopIsLive = () => document.documentElement.dataset.live === 'shop' && !motionReduced()

const MAX_PIECES = 260
let canvas = null
let pen = null
let pieces = []
let last = 0

function draw(now) {
  const dt = Math.min(0.032, (now - last) / 1000 || 0.016)
  last = now
  const scale = canvas.width / window.innerWidth
  pen.setTransform(scale, 0, 0, scale, 0, 0)
  pen.clearRect(0, 0, window.innerWidth, window.innerHeight)
  pieces = pieces.filter((piece) => {
    piece.age += dt
    if (piece.age > piece.life) return false
    piece.vy += piece.gravity * dt
    piece.vx *= 1 - 1.6 * dt
    piece.vy *= 1 - 1.2 * dt
    piece.x += piece.vx * dt
    piece.y += piece.vy * dt
    piece.angle += piece.spin * dt
    pen.save()
    pen.globalAlpha = Math.min(1, (1 - piece.age / piece.life) * 2.5)
    pen.translate(piece.x, piece.y)
    pen.rotate(piece.angle)
    // Paper turns over as it falls.
    pen.scale(1, Math.cos(piece.angle * 1.7))
    pen.fillStyle = piece.color
    if (piece.round) {
      pen.beginPath()
      pen.arc(0, 0, piece.size / 2, 0, 7)
      pen.fill()
    } else {
      pen.fillRect(-piece.size / 2, -piece.size / 3, piece.size, piece.size * 0.66)
    }
    pen.restore()
    return true
  })
  if (pieces.length) {
    window.requestAnimationFrame(draw)
  } else {
    canvas.remove()
    canvas = null
  }
}

export function throwPaper(x, y, { count = 10, power = 260, size = 8, gravity = 900, life = 0.7, up = 0, colors } = {}) {
  if (motionReduced()) return
  const store = getComputedStyle(document.documentElement).getPropertyValue('--merchant-primary').trim() || '#d9300a'
  const palette = colors ?? [store, store, '#ffd21f', '#ffffff']
  if (!canvas) {
    canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    canvas.className = 'live-paper'
    const scale = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = window.innerWidth * scale
    canvas.height = window.innerHeight * scale
    pen = canvas.getContext('2d')
    document.body.appendChild(canvas)
    last = performance.now()
    window.requestAnimationFrame(draw)
  }
  for (let index = 0; index < count && pieces.length < MAX_PIECES; index += 1) {
    const angle = (index / count) * Math.PI * 2 + Math.random() * 0.5
    const speed = power * (0.55 + Math.random() * 0.6)
    pieces.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - up,
      gravity,
      angle: Math.random() * 6,
      spin: (Math.random() - 0.5) * 16,
      size: size * (0.7 + Math.random() * 0.7),
      round: index % 3 === 0,
      color: palette[index % palette.length],
      age: 0,
      life: life * (0.7 + Math.random() * 0.5),
    })
  }
}

/** The order went through: two cannons from the bottom corners. */
export function celebrate() {
  if (!shopIsLive()) return
  const width = window.innerWidth
  const height = window.innerHeight
  const shot = { count: 60, power: 620, size: 12, gravity: 760, life: 2.4, up: height * 1.15 }
  throwPaper(width * 0.12, height, shot)
  throwPaper(width * 0.88, height, shot)
}
