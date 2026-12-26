/**
 * The pure motion maths behind the "vitrine" storefront: hanging price tags,
 * the opening carousel and the throw into the bag. No DOM, so `npm test`
 * covers it.
 */

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
const mix = (from, to, at) => from + (to - from) * at
const smooth = (value) => {
  const at = clamp(value, 0, 1)
  return at * at * (3 - 2 * at)
}

/** Widest a tag may swing, in degrees. */
export const MAX_SWING = 38

/** One step of a hanging tag: `push` is what moved it, `stiffness` its string. */
export function swingStep({ angle, speed }, push, dt, stiffness = 90) {
  const step = Math.min(dt, 0.032)
  const nextSpeed = speed + (-stiffness * angle - 3.2 * speed + push) * step
  const nextAngle = angle + nextSpeed * step
  // At the end of its string it stops rather than winding up.
  if (Math.abs(nextAngle) >= MAX_SWING) return { angle: Math.sign(nextAngle) * MAX_SWING, speed: 0 }
  return { angle: nextAngle, speed: nextSpeed }
}

/** Where a product stands on the stage once it is still: card widths, px, degrees. */
export function stagePose(offset) {
  const distance = Math.abs(offset)
  // Neighbours stand close; those further out tuck in behind them.
  const spread = Math.sign(offset) * (distance <= 1 ? distance * 0.78 : 0.78 + (distance - 1) * 0.52)
  return { x: spread, z: -120 * distance, turn: clamp(offset, -1, 1) * -26 }
}

/**
 * The opening: products ride a carousel that slows down and then opens out into
 * their places on the stage. `time` runs 0 to 1; `offset` is the product's
 * distance from the one that ends up in front. At 1 it equals stagePose().
 */
export function carouselPose(offset, count, time, cardWidth) {
  const slowing = 1 - (1 - clamp(time, 0, 1)) ** 4
  const theta = (offset / count) * Math.PI * 2 - (1 - slowing) * Math.PI * 3.2
  const settle = smooth((time - 0.5) / 0.5)
  const rest = stagePose(offset)
  const facing = Math.cos(theta)
  return {
    x: mix(Math.sin(theta) * 0.95, rest.x, settle),
    z: mix((facing - 1) * 0.95 * cardWidth, rest.z, settle),
    turn: mix(Math.sin(theta) * 50, rest.turn, settle),
    // Rises into the window on the way in.
    rise: (1 - smooth(time / 0.35)) * 60,
    shade: mix(((1 - facing) / 2) * 0.6, Math.min(0.5, Math.abs(offset) * 0.28), settle),
    opacity: mix(1, clamp(3 - Math.abs(offset), 0, 1), settle),
  }
}

/** Points of a throw from (0,0) to (dx,dy) that first goes `lift` px up. */
export function throwPath(dx, dy, lift, steps = 14) {
  // Height is a parabola through the start and end whose peak is `lift` above
  // whichever of the two is higher.
  const peak = Math.min(0, dy) - lift
  const up = Math.sqrt(-peak)
  const down = Math.sqrt(dy - peak)
  const top = up / (up + down)
  return Array.from({ length: steps + 1 }, (_, index) => {
    const at = index / steps
    const fall = (at - top) / (at < top ? top : 1 - top)
    return { at, x: dx * at, y: peak + (at < top ? -peak : dy - peak) * fall * fall }
  })
}
