import { useEffect, useRef, useState } from 'react'

const TICK_MS = 100

/**
 * Milliseconds since the timer started, counting only while `running` is true
 * and stopping at `limit`. Based on Date.now() so a slow device or a busy tab
 * doesn't drift.
 */
export function useElapsed(running: boolean, limit = Infinity): number {
  const [elapsed, setElapsed] = useState(0)
  const total = useRef(0)

  useEffect(() => {
    if (!running) return
    const startedAt = Date.now() - total.current
    const timer = setInterval(() => {
      total.current = Math.min(limit, Date.now() - startedAt)
      setElapsed(total.current)
      if (total.current >= limit) clearInterval(timer)
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [running, limit])

  return elapsed
}
