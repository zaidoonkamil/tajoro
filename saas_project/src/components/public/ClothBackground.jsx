import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useTheme } from '../../hooks/useTheme'
import { clothPalette, hexToRgb, rgbToHex, vividColor } from '../../utils/clothColors'
import { dyeCloth, hangCloth, ripple } from '../../utils/clothEngine'
import { photoColor } from '../../utils/photoColor'
import { readableInk } from '../../utils/vitrine'

const DARK_INK = '#141210'

/**
 * The living cloth behind a whole storefront (utils/clothEngine.js).
 *
 * It hangs in the shop's own colour, then follows the customer: any element
 * carrying data-cloth-src dyes it with that photo's colour while it is the one
 * across the middle of the screen, and `focusSrc` (the product being looked at
 * in the sheet) comes before all of them. Every touch sends a wave through it.
 *
 * Sets on <html>, so that overlays portalled to <body> have them too:
 *   data-cloth     while it hangs
 *   --cloth-ink    the text colour that reads on it, whatever its colour
 *   --cloth-under  the reverse: a colour that reads on a --cloth-ink surface
 *   --cloth-base   its present colour, flat; the whole background without WebGL
 */
export default function ClothBackground({ accent, focusSrc, watch }) {
  const { theme } = useTheme()
  const still = Boolean(useReducedMotion())
  const canvasRef = useRef(null)
  const night = theme === 'dark'
  const ink = night || readableInk(accent) !== DARK_INK ? 'light' : 'dark'
  const own = useMemo(() => hexToRgb(accent) ?? [0.85, 0.19, 0.04], [accent])
  const shop = useMemo(() => clothPalette(own, { ink, night }), [own, ink, night])
  // What the hanging effect starts from; later changes are dyed in, not re-hung.
  const first = useRef(shop)

  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.cloth = ''
    root.style.setProperty('--cloth-ink', ink === 'light' ? '#ffffff' : DARK_INK)
    root.style.setProperty('--cloth-under', rgbToHex(ink === 'light' ? clothPalette(own).base : shop.light))
    root.style.setProperty('--cloth-base', rgbToHex(shop.base))
    return () => {
      delete root.dataset.cloth
      for (const name of ['--cloth-ink', '--cloth-under', '--cloth-base']) root.style.removeProperty(name)
    }
  }, [ink, own, shop])

  useEffect(() => hangCloth(canvasRef.current, { palette: first.current, still }) ?? undefined, [still])

  // Colour follows what is being looked at.
  useEffect(() => {
    const storefront = canvasRef.current.parentElement
    let gone = false
    let wanted
    let frame = 0
    const look = async () => {
      frame = 0
      const middle = window.innerHeight * 0.5
      const seen = focusSrc
        ? null
        : [...storefront.querySelectorAll('[data-cloth-src]')].find((element) => {
            const box = element.getBoundingClientRect()
            return box.top <= middle && box.bottom > middle
          })
      // Between two sections the cloth keeps the colour it has.
      if (!focusSrc && !seen && wanted !== undefined) return
      const src = focusSrc || seen?.dataset.clothSrc || ''
      if (src === wanted) return
      wanted = src
      const color = await photoColor(src)
      if (gone || wanted !== src) return
      const palette = color ? clothPalette(vividColor(color, ink), { ink, night }) : shop
      document.documentElement.style.setProperty('--cloth-base', rgbToHex(palette.base))
      dyeCloth(palette, { x: window.innerWidth / 2, y: middle })
    }
    const queue = () => {
      if (!frame) frame = window.requestAnimationFrame(look)
    }
    queue()
    // The stage changes its photo in place, without any scrolling.
    const observer = new MutationObserver(queue)
    observer.observe(storefront, { subtree: true, attributes: true, attributeFilter: ['data-cloth-src'] })
    window.addEventListener('scroll', queue, { passive: true })
    return () => {
      gone = true
      window.cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', queue)
    }
  }, [focusSrc, watch, shop, ink, night])

  // Every touch, on the page or on anything over it.
  useEffect(() => {
    let last = null
    const press = (event) => {
      last = { x: event.clientX, y: event.clientY, at: event.timeStamp }
      ripple(event.clientX, event.clientY, 0.4)
    }
    const move = (event) => {
      if (last && event.timeStamp - last.at < 110) return
      if (last && Math.hypot(event.clientX - last.x, event.clientY - last.y) < 36) return
      last = { x: event.clientX, y: event.clientY, at: event.timeStamp }
      ripple(event.clientX, event.clientY, 0.12)
    }
    window.addEventListener('pointerdown', press, { passive: true })
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('pointermove', move)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className="cloth-background" />
}
