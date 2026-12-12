import { useEffect, useEffectEvent } from 'react'

/** Returns `false` for a key it does not use; anything else means the key was handled. */
export type KeyHandler = (event: KeyboardEvent) => boolean | void

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  )
}

/**
 * Game controls for a physical keyboard, so a laptop on the table plays as well as a phone.
 * Ignores keys typed into a text field and browser shortcuts (Ctrl, Cmd, Alt). A handled key
 * has its default prevented, which also stops Space or Enter from clicking a focused button
 * a second time.
 */
export function useKeyboard(handler: KeyHandler, enabled = true) {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return
    if (handler(event) === false) return
    event.preventDefault()
  })

  useEffect(() => {
    if (!enabled) return
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [enabled])
}
