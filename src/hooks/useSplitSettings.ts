import { useState } from 'react'
import { useMediaQuery } from './useMediaQuery'

export interface SplitSettings {
  /** True on a phone: the game settings take two steps instead of one. */
  separate: boolean
  /** Show the first half now (always on desktop, where both halves share one screen). */
  showFirst: boolean
  /** Show the second half now, usually the categories. */
  showSecond: boolean
  open: () => void
  close: () => void
}

/**
 * Game settings that don't fit a phone's screen, such as settings plus categories, split
 * into two steps there, so neither needs scrolling. On desktop both stay on one step.
 */
export function useSplitSettings(): SplitSettings {
  const desktop = useMediaQuery('(min-width: 64rem)')
  const [opened, setOpened] = useState(false)
  return {
    separate: !desktop,
    showFirst: desktop || !opened,
    showSecond: desktop || opened,
    open: () => setOpened(true),
    close: () => setOpened(false),
  }
}
