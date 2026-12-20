import { useSyncExternalStore } from 'react'

/** The width where screens switch to the desktop layout; keep in step with the CSS. */
const DESKTOP = '(min-width: 64rem)'

function subscribe(onChange: () => void): () => void {
  const query = globalThis.matchMedia?.(DESKTOP)
  query?.addEventListener('change', onChange)
  return () => query?.removeEventListener('change', onChange)
}

const isDesktop = () => globalThis.matchMedia?.(DESKTOP).matches ?? false

/** True on a laptop or monitor, where a screen has room for more than a phone's. */
export function useIsDesktop(): boolean {
  return useSyncExternalStore(subscribe, isDesktop, () => false)
}
