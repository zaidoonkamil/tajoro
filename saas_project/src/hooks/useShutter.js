import { useEffect, useState } from 'react'
import { itemState } from '../utils/itemState'

const OPENING_MS = 1300

/** Resolves once a photo can be painted, or after `limit` ms on a slow line. */
function whenPainted(src, limit = 1600) {
  if (!src) return Promise.resolve()
  const image = new Image()
  image.src = src
  return Promise.race([
    image.decode().catch(() => {}),
    new Promise((resolve) => {
      window.setTimeout(resolve, limit)
    }),
  ])
}

/**
 * The entrance of a design that opens on its products: 'closed' while they
 * load, 'opening' once the lead one can be painted, 'open' after. Opens once
 * per visit: coming back from search doesn't replay it.
 */
export function useShutter(leadItem, reduceMotion) {
  const [state, setState] = useState(reduceMotion ? 'open' : 'closed')
  const ready = Boolean(leadItem)
  const cover = leadItem ? itemState(leadItem).cover : null
  useEffect(() => {
    if (state !== 'closed' || !ready) return undefined
    let gone = false
    whenPainted(cover).then(() => !gone && setState('opening'))
    return () => {
      gone = true
    }
  }, [state, ready, cover])
  useEffect(() => {
    if (state !== 'opening') return undefined
    const timer = window.setTimeout(() => setState('open'), OPENING_MS)
    return () => window.clearTimeout(timer)
  }, [state])
  return state
}
