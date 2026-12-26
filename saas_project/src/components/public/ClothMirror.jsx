import { useEffect, useRef } from 'react'
import { mirrorCloth } from '../../utils/clothEngine'

/**
 * The storefront's living cloth, continued on a surface that covers the page
 * (a drawer's header, the product sheet). Hidden by index.css unless a
 * ClothBackground is hanging, so shared overlays can always render it.
 */
export default function ClothMirror() {
  const ref = useRef(null)
  useEffect(() => mirrorCloth(ref.current), [])
  return <canvas ref={ref} aria-hidden="true" className="cloth-mirror" />
}
