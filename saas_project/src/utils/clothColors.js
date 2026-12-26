/**
 * Colours for the living cloth behind the "vitrine" storefront
 * (utils/clothEngine.js). Whatever colour comes in — the merchant's accent or
 * one lifted from a product photo — is brought to a brightness the page's ink
 * is legible on (at least 4.5:1 on the cloth's folds and highlights alike), so
 * the background can change freely under text that stays one colour.
 * Pure, so `npm test` can cover it.
 */
const toLinear = (value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
const toGamma = (value) => (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055)
const luminanceOf = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b
const clamp = (value, low, high) => Math.max(low, Math.min(high, value))

export function hexToRgb(hex) {
  if (!/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(hex ?? '')) return null
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
}

export const rgbToHex = (rgb) =>
  `#${rgb.map((value) => Math.round(clamp(value, 0, 1) * 255).toString(16).padStart(2, '0')).join('')}`

function rgbToHsl([r, g, b]) {
  const high = Math.max(r, g, b)
  const low = Math.min(r, g, b)
  const chroma = high - low
  const l = (high + low) / 2
  if (!chroma) return [0, 0, l]
  let hue
  if (high === r) hue = ((g - b) / chroma + 6) % 6
  else if (high === g) hue = (b - r) / chroma + 2
  else hue = (r - g) / chroma + 4
  return [hue * 60, chroma / (1 - Math.abs(2 * l - 1)), l]
}

function hslToRgb([h, s, l]) {
  const spread = s * Math.min(l, 1 - l)
  return [0, 8, 4].map((n) => {
    const k = (n + (((h % 360) + 360) % 360) / 30) % 12
    return l - spread * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  })
}

const turn = (rgb, degrees) => {
  const [h, s, l] = rgbToHsl(rgb)
  return hslToRgb([h + degrees, s, l])
}

/**
 * A photo's colour as dye: the same hue at full strength. Under light ink the
 * cloth is dark, and a dark yellow is only mud — those hues lean to amber or to
 * green, whichever is nearer.
 */
export function vividColor(rgb, ink = 'light') {
  let [h] = rgbToHsl(rgb)
  if (ink === 'light') {
    if (h > 18 && h <= 62) h = 18 + (h - 18) * 0.18
    else if (h > 62 && h < 130) h = 130 + (h - 130) * 0.25
  }
  return hslToRgb([h, 0.88, 0.5])
}

/** The same hue at an exact relative luminance: darker by scaling, lighter towards white. */
function atLuminance(linear, target) {
  const current = luminanceOf(linear)
  if (current >= target) return linear.map((value) => (value * target) / current)
  const mix = (target - current) / (1 - current)
  return linear.map((value) => value + (1 - value) * mix)
}

/**
 * { deep, base, light } (sRGB, 0–1) for the cloth's folds, body and highlights.
 * The hue leans one way in the light and the other in the shade, as shot silk
 * does. `ink` is the text colour on it: 'light' or 'dark'.
 */
export function clothPalette(rgb, { ink = 'light', night = false } = {}) {
  const linear = rgb.map(toLinear)
  const own = luminanceOf(linear)
  let base
  let light
  let deep
  if (ink === 'dark') {
    base = clamp(own, 0.42, 0.62)
    light = Math.min(0.86, base * 1.45)
    deep = Math.max(0.25, base * 0.56)
  } else {
    base = night ? clamp(own * 0.35, 0.012, 0.036) : clamp(own, 0.025, 0.112)
    light = Math.min(0.182, base * 1.75 + 0.012)
    deep = base * 0.17
  }
  const shade = (target, lean) => atLuminance(turn(rgb, lean).map((value) => toLinear(clamp(value, 0, 1))), target).map(toGamma)
  // Warm colours catch the light as red; the other way lies olive.
  const [hue] = rgbToHsl(rgb)
  const warm = hue > 8 && hue < 75
  return { deep: shade(deep, -16), base: shade(base, 0), light: shade(light, warm ? -20 : 20) }
}

/**
 * The colour a photo is remembered by: its strongest hue, weighted towards the
 * middle of the frame. `pixels` is RGBA bytes of a size×size thumbnail. Null
 * for a photo with no real colour in it, so the caller keeps the shop's own.
 */
export function dominantColor(pixels, size) {
  const bins = Array.from({ length: 18 }, () => ({ weight: 0, rgb: [0, 0, 0] }))
  let total = 0
  for (let index = 0; index < size * size; index += 1) {
    const [r, g, b, a] = [0, 1, 2, 3].map((channel) => pixels[index * 4 + channel] / 255)
    const high = Math.max(r, g, b)
    const chroma = high - Math.min(r, g, b)
    const dx = (index % size) / (size - 1) - 0.5
    const dy = Math.floor(index / size) / (size - 1) - 0.5
    const middle = 1.3 - Math.hypot(dx, dy)
    total += middle
    if (a < 0.5 || chroma < 0.13) continue
    const bin = bins[Math.floor(rgbToHsl([r, g, b])[0] / 20) % 18]
    // Squared: a small vivid thing is remembered over a large pale wall.
    const weight = middle * chroma ** 2
    bin.weight += weight
    ;[r, g, b].forEach((value, channel) => {
      bin.rgb[channel] += value * weight
    })
  }
  const best = bins.reduce((top, bin) => (bin.weight > top.weight ? bin : top))
  if (!total || best.weight / total < 0.004) return null
  return best.rgb.map((value) => value / best.weight)
}
