import { useEffect, useRef, useState } from 'react'

const TICK_MS = 100

/**
 * A countdown from `totalMs` that only runs while `running` is true, so it can
 * be paused and resumed. Returns the milliseconds left.
 */
export function useClock(totalMs: number, running: boolean): number {
  const [remaining, setRemaining] = useState(totalMs)
  const left = useRef(totalMs)

  useEffect(() => {
    if (!running) return
    const endsAt = Date.now() + left.current
    const timer = setInterval(() => {
      left.current = Math.max(0, endsAt - Date.now())
      setRemaining(left.current)
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [running])

  return remaining
}
