import { useEffect } from 'react'
import { motionReduced } from '../utils/confetti'

/**
 * What the trade designs add to scrolling: --p on each [data-tr-prop] runs 0 to
 * 1 as it crosses the screen, which works the objects at the sides (trade.css),
 * and each [data-tr-mark] behind a heading is drawn on arrival. Everything else
 * that moves is shared: hooks/useShopMotion.js.
 */
export function useTradeMotion(rootRef) {
  useEffect(() => {
    const root = rootRef.current
    if (!root || motionReduced() || !('IntersectionObserver' in window)) return undefined
    const props = new Set()
    const known = new WeakSet()
    let frame = 0

    const sync = () => {
      frame = 0
      const height = window.innerHeight
      const boxes = [...props].map((prop) => [prop, prop.getBoundingClientRect()])
      for (const [prop, box] of boxes) {
        const at = (height * 0.95 - box.top) / (height * 0.6)
        prop.style.setProperty('--p', Math.max(0, Math.min(1, at)).toFixed(3))
      }
    }
    const wake = () => {
      if (!frame) frame = window.requestAnimationFrame(sync)
    }

    const near = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (target.matches('[data-tr-prop]')) {
            if (isIntersecting) props.add(target)
            else props.delete(target)
          } else if (isIntersecting) {
            for (const mark of target.querySelectorAll(':scope > [data-tr-mark]')) mark.dataset.in = ''
            near.unobserve(target)
          }
        }
        wake()
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    const survey = () => {
      for (const found of root.querySelectorAll('[data-tr-prop], [data-tr-mark]')) {
        if (known.has(found)) continue
        known.add(found)
        // An undrawn mark is clipped to nothing, which never counts as on
        // screen: watch what it is drawn on.
        near.observe(found.matches('[data-tr-mark]') ? found.parentElement : found)
      }
    }
    survey()
    // The menu loads in pages and search swaps it, so sections come and go.
    const changes = new MutationObserver(survey)
    changes.observe(root, { childList: true, subtree: true })
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', wake)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      near.disconnect()
      changes.disconnect()
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', wake)
    }
  }, [rootRef])
}
