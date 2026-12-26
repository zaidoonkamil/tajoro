import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useShopMotion } from '../../hooks/useShopMotion'
import { motionReduced } from '../../utils/confetti'

const RISE_MS = 1150
// On a slow line the door opens anyway rather than keep the customer outside.
const LONGEST_WAIT_MS = 2500

/** The shop's shutter over the whole screen: up once the products are here. */
function Shutter({ name, ready }) {
  const [state, setState] = useState(() => (motionReduced() ? 'open' : 'closed'))

  useEffect(() => {
    if (state !== 'closed') return undefined
    const timer = window.setTimeout(() => setState('opening'), ready ? 420 : LONGEST_WAIT_MS)
    return () => window.clearTimeout(timer)
  }, [state, ready])
  useEffect(() => {
    if (state !== 'opening') return undefined
    const timer = window.setTimeout(() => setState('open'), RISE_MS)
    return () => window.clearTimeout(timer)
  }, [state])

  if (state === 'open') return null
  return createPortal(
    <div aria-hidden="true" translate="no" className={`v-shutter live-shutter notranslate ${state === 'opening' ? 'is-opening' : ''}`}>
      <span>
        <b dir="auto">{name}</b>
      </span>
    </div>,
    document.body,
  )
}

/**
 * The motion every storefront has, whichever design it wears: the shutter on
 * the way in and everything in useShopMotion after that. Must be rendered
 * inside .public-storefront. A design takes part by marking its markup with
 * the data-shop-* attributes listed in hooks/useShopMotion.js.
 *
 * `shutter` is off for designs and stores with an entrance of their own.
 */
export default function ShopMotion({ name, ready, shutter }) {
  const ref = useRef(null)
  useShopMotion(ref)
  // Decided on arrival: a welcome screen that closes later doesn't bring one down.
  const [entrance] = useState(shutter)
  return (
    <span ref={ref} hidden>
      {entrance && <Shutter name={name} ready={ready} />}
    </span>
  )
}
