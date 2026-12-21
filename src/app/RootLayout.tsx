import { useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { AppHeader } from '../components/AppHeader/AppHeader'
import { useSeatColors } from '../components/PlayerList/usePlayers'
import { reloadApp, useUpdateStatus } from '../updates/appUpdate'
import styles from './RootLayout.module.css'

export function RootLayout() {
  const { pathname } = useLocation()
  const update = useUpdateStatus()
  useSeatColors()

  // A new release has downloaded: switch to it on the home screen, never in the middle of a game.
  useEffect(() => {
    if (update === 'ready' && pathname === '/') reloadApp()
  }, [update, pathname])

  return (
    <div className={styles.layout}>
      <AppHeader />
      <main className={styles.main}>
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  )
}
