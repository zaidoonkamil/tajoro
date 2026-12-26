import { dominantColor } from './clothColors.js'

const SIZE = 24
const known = new Map()

/**
 * The colour of a product photo, or null when it has none or can't be read (a
 * photo host that sends no CORS header). Each photo is read once per visit.
 */
export function photoColor(src) {
  if (!src) return Promise.resolve(null)
  if (!known.has(src)) {
    known.set(
      src,
      new Promise((resolve) => {
        const image = new Image()
        image.crossOrigin = 'anonymous'
        image.onerror = () => resolve(null)
        image.onload = () => {
          try {
            const canvas = document.createElement('canvas')
            canvas.width = SIZE
            canvas.height = SIZE
            const pen = canvas.getContext('2d', { willReadFrequently: true })
            pen.drawImage(image, 0, 0, SIZE, SIZE)
            resolve(dominantColor(pen.getImageData(0, 0, SIZE, SIZE).data, SIZE))
          } catch {
            resolve(null)
          }
        }
        image.src = src
      }),
    )
  }
  return known.get(src)
}
