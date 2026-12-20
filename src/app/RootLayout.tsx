import { useEffect, useLayoutEffect, useRef } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { AppHeader } from '../components/AppHeader/AppHeader'
import { useSeatColors } from '../components/PlayerList/usePlayers'
import { reloadApp, useUpdateStatus } from '../updates/appUpdate'
import styles from './RootLayout.module.css'

export function RootLayout() {
  const main = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  const shown = useRef(pathname)
  const update = useUpdateStatus()
  useSeatColors()

  // A new release has downloaded: switch to it on the home screen, never in the middle of a game.
  useEffect(() => {
    if (update === 'ready' && pathname === '/') reloadApp()
  }, [update, pathname])

  // On a phone the screen scrolls inside <main>, which stays between pages: start each page at the top.
  useLayoutEffect(() => {
    if (shown.current === pathname) return
    shown.current = pathname
    main.current?.scrollTo?.(0, 0)
  })

  return (
    <div className={styles.layout}>
      <div className={styles.statusBar} aria-hidden="true" />
      <AppHeader />
      <main ref={main} className={styles.main}>
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  )
}
