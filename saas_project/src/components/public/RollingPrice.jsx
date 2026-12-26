import { useEffect, useRef, useState } from 'react'
import Price from './Price'
import { shopIsLive } from '../../utils/confetti'

const ROLL_MS = 420

/** A Price that counts from its last value to the new one, on the living design. */
export default function RollingPrice({ value, ...props }) {
  const goal = Number(value) || 0
  const [shown, setShown] = useState(goal)
  const now = useRef(goal)

  useEffect(() => {
    const from = now.current
    if (from === goal) return undefined
    const settle = () => {
      now.current = goal
      setShown(goal)
    }
    if (!shopIsLive()) {
      settle()
      return undefined
    }
    const start = performance.now()
    // Whole steps only: a price never shows fractions it doesn't have.
    const step = Number.isInteger(from) && Number.isInteger(goal) ? (goal % 250 || from % 250 ? 1 : 250) : 0.01
    let frame = 0
    const roll = (time) => {
      const at = Math.min(1, (time - start) / ROLL_MS)
      if (at >= 1) {
        settle()
        return
      }
      now.current = Math.round((from + (goal - from) * (1 - (1 - at) ** 3)) / step) * step
      setShown(now.current)
      frame = window.requestAnimationFrame(roll)
    }
    frame = window.requestAnimationFrame(roll)
    return () => window.cancelAnimationFrame(frame)
  }, [goal])

  return <Price value={shown} {...props} />
}
