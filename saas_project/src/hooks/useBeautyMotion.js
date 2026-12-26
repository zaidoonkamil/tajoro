import { useEffect } from 'react'
import { motionReduced } from '../utils/confetti'

/**
 * The beauty design's own answer to scrolling: --p on each [data-b-prop] runs
 * 0 to 1 as it crosses the screen, which twists the lipstick up, lifts the
 * polish brush and so on (beauty.css), and [data-b-smear] is painted on arrival.
 * Everything else that moves is shared: hooks/useShopMotion.js.
 */
export function useBeautyMotion(rootRef) {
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
          if (target.matches('[data-b-prop]')) {
            if (isIntersecting) props.add(target)
            else props.delete(target)
          } else if (isIntersecting) {
            for (const smear of target.querySelectorAll(':scope > [data-b-smear]')) smear.dataset.in = ''
            near.unobserve(target)
          }
        }
        wake()
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    const survey = () => {
      for (const mark of root.querySelectorAll('[data-b-prop], [data-b-smear]')) {
        if (known.has(mark)) continue
        known.add(mark)
        // An unpainted stroke is clipped to nothing, which never counts as on
        // screen: watch what it is painted on.
        const element = mark.matches('[data-b-smear]') ? mark.parentElement : mark
        near.observe(element)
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
