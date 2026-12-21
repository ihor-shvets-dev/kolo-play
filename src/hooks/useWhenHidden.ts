import { useEffect } from 'react'

/** Calls `onHidden` when the page is hidden, such as by a phone call or another tab. */
export function useWhenHidden(onHidden: () => void, enabled = true): void {
  useEffect(() => {
    if (!enabled) return
    const check = () => {
      if (document.hidden) onHidden()
    }
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [onHidden, enabled])
}
