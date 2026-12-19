import { useEffect } from 'react'

/**
 * Keeps the screen from dimming while `active`, so a phone lying on the table
 * stays awake mid-round. Browsers drop the lock when the tab is hidden, so it
 * is asked for again on return. Best effort: without the Wake Lock API
 * (and in tests) nothing happens.
 */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active || !globalThis.navigator?.wakeLock) return
    let sentinel: WakeLockSentinel | null = null
    let released = false

    const request = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        const next = await navigator.wakeLock.request('screen')
        if (released) void next.release()
        else sentinel = next
      } catch {
        // Low battery mode or a denied permission: the screen may dim.
      }
    }

    void request()
    document.addEventListener('visibilitychange', request)
    return () => {
      released = true
      document.removeEventListener('visibilitychange', request)
      void sentinel?.release().catch(() => undefined)
    }
  }, [active])
}
