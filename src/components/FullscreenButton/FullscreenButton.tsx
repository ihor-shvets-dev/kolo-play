import { useTranslation } from 'react-i18next'
import { Icon } from '../Icon/Icon'
import styles from './FullscreenButton.module.css'
import { useFullscreen } from './useFullscreen'

/** Takes the app full screen, handy when a laptop or tablet is the shared screen. */
export function FullscreenButton() {
  const { t } = useTranslation()
  const { supported, active, toggle } = useFullscreen()

  if (!supported) return null

  const label = active ? t('app.fullscreen.exit') : t('app.fullscreen.enter')
  return (
    <button
      type="button"
      className={styles.button}
      aria-label={label}
      title={label}
      aria-pressed={active}
      onClick={toggle}
    >
      <Icon name={active ? 'shrink' : 'expand'} size={20} />
    </button>
  )
}
