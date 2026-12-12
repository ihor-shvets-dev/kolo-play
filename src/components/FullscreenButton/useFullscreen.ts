import { useCallback, useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
  document.addEventListener('fullscreenchange', onChange)
  return () => document.removeEventListener('fullscreenchange', onChange)
}

const isFullscreen = () => Boolean(document.fullscreenElement)
const serverSnapshot = () => false

/**
 * The browser's Fullscreen API as React state. `supported` is false where a page cannot go
 * full screen (iPhone Safari, some embedded browsers), so callers can hide the control.
 */
export function useFullscreen() {
  const active = useSyncExternalStore(subscribe, isFullscreen, serverSnapshot)
  const supported = typeof document !== 'undefined' && document.fullscreenEnabled === true

  const toggle = useCallback(() => {
    // A refused request (e.g. not from a user gesture) changes nothing, so it is safe to ignore.
    const request = isFullscreen()
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen()
    request.catch(() => {})
  }, [])

  return { supported, active, toggle }
}
