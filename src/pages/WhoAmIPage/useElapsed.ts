import { useEffect, useRef, useState } from 'react'

const TICK_MS = 100

/**
 * Milliseconds on a stopwatch that counts only while `running` is true. Based on
 * Date.now() so a slow device or a busy tab doesn't drift.
 */
export function useElapsed(running: boolean): number {
  const [elapsed, setElapsed] = useState(0)
  const total = useRef(0)

  useEffect(() => {
    if (!running) return
    const startedAt = Date.now() - total.current
    const timer = setInterval(() => {
      total.current = Date.now() - startedAt
      setElapsed(total.current)
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [running])

  return elapsed
}
