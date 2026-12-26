import test from 'node:test'
import assert from 'node:assert/strict'
import { clothPalette, dominantColor, hexToRgb, rgbToHex, vividColor } from '../src/utils/clothColors.js'

const luminance = (rgb) => {
  const [r, g, b] = rgb.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}

test('clothPalette: the ink reads on every tone of any colour, day and night', () => {
  for (const hex of ['#000000', '#ffffff', '#ffe600', '#1f3bff', '#d9300a', '#00ff66', '#7a7a7a', '#c91f63']) {
    for (const [ink, night] of [['light', false], ['light', true], ['dark', false]]) {
      const text = hexToRgb(ink === 'light' ? '#ffffff' : '#141210')
      for (const [tone, rgb] of Object.entries(clothPalette(hexToRgb(hex), { ink, night }))) {
        assert.ok(contrast(text, rgb) >= 4.5, `${ink} on ${hex} ${tone}: ${contrast(text, rgb).toFixed(2)}`)
      }
    }
  }
})

test('dominantColor: finds the strongest hue, and none in a grey photo', () => {
  const size = 8
  const paint = (pick) => Uint8ClampedArray.from({ length: size * size * 4 }, (_, i) => pick(Math.floor(i / 4))[i % 4])
  const red = dominantColor(paint((i) => (i % 3 ? [235, 235, 235, 255] : [200, 30, 30, 255])), size)
  assert.ok(red[0] > 0.7 && red[1] < 0.2 && red[2] < 0.2, String(red))
  assert.equal(dominantColor(paint(() => [120, 122, 121, 255]), size), null)
})

test('vividColor: keeps the hue, at full strength, and never a dark yellow', () => {
  const [r, g, b] = vividColor([0.35, 0.42, 0.52])
  assert.ok(b > r && b > g && Math.max(r, g, b) - Math.min(r, g, b) > 0.7)
  const amber = vividColor(hexToRgb('#d8b64a'), 'light')
  assert.ok(amber[0] > 0.8 && amber[1] < 0.5, String(amber))
  const yellow = vividColor(hexToRgb('#d8b64a'), 'dark')
  assert.ok(yellow[1] > 0.6, String(yellow))
})

test('hex round trip, and bad input is refused', () => {
  assert.equal(rgbToHex(hexToRgb('#1f3bff')), '#1f3bff')
  assert.equal(hexToRgb('blue'), null)
})
