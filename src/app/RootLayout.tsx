import { Outlet, ScrollRestoration } from 'react-router'
import { AppHeader } from '../components/AppHeader/AppHeader'
import styles from './RootLayout.module.css'

export function RootLayout() {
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
