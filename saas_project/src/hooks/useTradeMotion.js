import { useEffect } from 'react'
import { motionReduced } from '../utils/confetti'
import { dropFrame, onNextFrame } from '../utils/frameQueue'
import { scrollStage } from '../utils/trade'

/** How much of the way is left after each 60th of a second. */
const EASE = 0.8
const SLOW_FRAME_MS = 45
const SLOW_FRAMES = 20

/** The parts of each that move with --p. It isn't handed down (trade.css): that
 *  would restyle everything inside at every frame, too much for a slow phone. */
const MOVING = {
  '': '.tr-move, .tr-sway, .tr-grow',
  item: '.tr-feature > .tr-frame, .tr-feature > .tr-text > *, .tr-charm, .tr-veil',
  // Cards further along a row are off the screen while it comes in.
  row: '.tr-cloth, .tr-item:nth-child(-n + 3) :is(.tr-frame, .tr-text, .tr-veil)',
  wideRow: '.tr-cloth, .tr-item:nth-child(-n + 6) :is(.tr-frame, .tr-text, .tr-veil)',
  page: 'i, .tr-runner',
}

/**
 * What the trade designs add to scrolling. Each [data-tr-prop] is given --p and
 * --q, 0 to 1, for where scrolling has carried it (what its value means is told
 * at utils/trade.js, scrollStage); trade.css and each design's own stylesheet
 * turn those into movement. They follow the page with a little give, so a mouse
 * wheel's steps don't show. [data-tr-mark] and [data-tr-title] are drawn once,
 * on arrival. Everything else that moves is shared: hooks/useShopMotion.js.
 */
export function useTradeMotion(rootRef) {
  useEffect(() => {
    const root = rootRef.current
    if (!root || motionReduced() || !('IntersectionObserver' in window)) return undefined
    const props = new Set()
    const states = new WeakMap()
    const known = new WeakSet()
    let queued = false
    let lastScroll = window.scrollY
    let lastTime = 0
    let slow = 0
    let calm = false

    const write = (prop, state) => {
      const { kind } = state
      const p = state.p.toFixed(3)
      const q = state.q.toFixed(3)
      if (p !== state.wroteP) {
        state.wroteP = p
        if (kind === 'band') prop.style.setProperty('--band', p)
        else {
          state.parts ??= prop.querySelectorAll(MOVING[kind === 'row' && window.innerWidth >= 900 ? 'wideRow' : kind] ?? 'x-none')
          for (const part of state.parts) part.style.setProperty('--p', p)
        }
      }
      if (q !== state.wroteQ) {
        prop.style.setProperty(kind === 'item' ? '--out' : '--q', (state.wroteQ = q))
        if (kind === 'away') prop.toggleAttribute('data-away', state.q > 0)
      }
      if (kind === 'page') prop.toggleAttribute('data-on', state.p > 0.004 && state.p < 0.996)
    }
    const boxOf = (prop) => (prop.dataset.trProp === 'page' ? prop.parentElement : prop).getBoundingClientRect()
    const target = (state, box) =>
      calm && state.kind !== 'page' && state.kind !== 'band'
        ? { p: 1, q: 0 }
        : scrollStage(state.kind, box, window.innerHeight, document.documentElement.scrollHeight - window.innerHeight - window.scrollY)

    const sync = (now) => {
      queued = false
      // A phone that can't keep up is spared the rest: everything is shown
      // finished, and only what costs next to nothing goes on moving.
      const took = now - lastTime
      lastTime = now
      if (took < 250) slow = Math.max(0, slow + (took > SLOW_FRAME_MS ? 1 : -1))
      if (slow > SLOW_FRAMES) calm = true
      const step = 1 - EASE ** (Math.min(100, Math.max(8, took)) / 16.7)
      const scroll = window.scrollY
      const moved = scroll - lastScroll
      lastScroll = scroll
      const aims = [...props].map((prop) => [prop, states.get(prop), target(states.get(prop), boxOf(prop))])
      return () => {
        let settling = false
        for (const [prop, state, aim] of aims) {
          for (const key of ['p', 'q']) {
            const gap = aim[key] - state[key]
            if (Math.abs(gap) < 0.004) state[key] = aim[key]
            else {
              state[key] += gap * step
              settling = true
            }
          }
          if (state.kind === 'page' && Math.abs(moved) > 1) prop.toggleAttribute('data-up', moved < 0)
          write(prop, state)
        }
        if (settling) wake()
      }
    }
    function wake() {
      if (queued) return
      queued = true
      onNextFrame(sync)
    }

    const near = new IntersectionObserver(
      (entries) => {
        for (const { target: prop, isIntersecting, boundingClientRect } of entries) {
          if (isIntersecting) props.add(prop)
          else {
            props.delete(prop)
            // Left between two frames: leave it finished, not half way.
            const state = states.get(prop)
            Object.assign(state, target(state, boundingClientRect))
            write(prop, state)
          }
        }
        wake()
      },
      { rootMargin: '15% 0px' },
    )
    const arrive = new IntersectionObserver(
      (entries) => {
        for (const { target: arrived, isIntersecting } of entries) {
          if (!isIntersecting) continue
          for (const mark of arrived.querySelectorAll(':scope > [data-tr-mark]')) mark.dataset.in = ''
          if (arrived.matches('[data-tr-title]')) arrived.dataset.in = ''
          arrive.unobserve(arrived)
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    const survey = () => {
      for (const found of root.querySelectorAll('[data-tr-prop], [data-tr-mark], [data-tr-title]')) {
        if (known.has(found)) continue
        known.add(found)
        if (found.matches('[data-tr-prop]')) {
          const kind = found.dataset.trProp
          const state = { kind, p: kind === 'away' ? 1 : 0, q: 0 }
          states.set(found, state)
          write(found, state)
          // The page's own is always worked on; it has no place to come into.
          if (kind === 'page') props.add(found)
          else near.observe(found)
        } else {
          // An undrawn mark is clipped to nothing, which never counts as on
          // screen: watch what it is drawn on.
          arrive.observe(found.matches('[data-tr-mark]') ? found.parentElement : found)
        }
      }
      for (const prop of props) {
        if (!prop.isConnected) props.delete(prop)
        // A row may have been given more products.
        const state = states.get(prop)
        if (state.kind === 'row') Object.assign(state, { parts: null, wroteP: null })
      }
      wake()
    }
    survey()
    // The menu loads in pages and search swaps it, so sections come and go.
    const changes = new MutationObserver(survey)
    changes.observe(root, { childList: true, subtree: true })
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', wake)
    return () => {
      dropFrame(sync)
      near.disconnect()
      arrive.disconnect()
      changes.disconnect()
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', wake)
    }
  }, [rootRef])
}
