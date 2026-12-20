import { useSyncExternalStore } from 'react'

/*
 * Keeps the app on the latest release. The service worker (vite-plugin-pwa in
 * autoUpdate mode) downloads a new release in the background and takes over
 * at once, but the open page keeps running the old code until it reloads.
 * So we reload when it is safe: on the home screen, never in the middle of a
 * game, or straight away when a player taps "Check for updates" in settings.
 */
export type UpdateStatus = 'idle' | 'checking' | 'latest' | 'ready' | 'failed'

let status: UpdateStatus = 'idle'
let registration: ServiceWorkerRegistration | undefined
let reloadWhenReady = false
const listeners = new Set<() => void>()

function setStatus(next: UpdateStatus): void {
  status = next
  listeners.forEach((listener) => listener())
}

export function reloadApp(): void {
  window.location.reload()
}

/** Registers the service worker and starts watching for new releases. Call once at start-up. */
export function startAppUpdates(): void {
  if (import.meta.env.DEV || !('serviceWorker' in navigator)) return
  const worker = navigator.serviceWorker

  // The first install also takes control of the page, and that is not an update.
  let controlled = Boolean(worker.controller)
  worker.addEventListener('controllerchange', () => {
    if (controlled) setStatus('ready')
    controlled = true
    if (reloadWhenReady) reloadApp()
  })

  worker
    .register('/sw.js', { scope: '/' })
    .then((registered) => (registration = registered))
    .catch(() => undefined)

  // An installed app can stay open for days: look again each time it comes back to the front.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') registration?.update().catch(() => undefined)
  })
}

/** Asks the server for a new release and reloads into it if there is one. */
export async function checkForUpdate(): Promise<void> {
  if (status === 'ready' || !registration) return reloadApp()
  setStatus('checking')
  try {
    await registration.update()
  } catch {
    return setStatus('failed')
  }
  const incoming = registration.installing ?? registration.waiting
  if (!incoming) return setStatus('latest')

  // The new release takes over as soon as it has downloaded; controllerchange reloads then.
  reloadWhenReady = true
  incoming.addEventListener('statechange', () => {
    if (incoming.state === 'redundant') setStatus('failed')
  })
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useUpdateStatus(): UpdateStatus {
  return useSyncExternalStore(subscribe, () => status)
}
