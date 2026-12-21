import { useTranslation } from 'react-i18next'
import { Button } from '../Button/Button'
import styles from './PauseOverlay.module.css'

interface PauseOverlayProps {
  onResume: () => void
  onEndRound: () => void
}

/** A paused round: it covers the whole screen, so nobody reads the word meanwhile. */
export function PauseOverlay({ onResume, onEndRound }: PauseOverlayProps) {
  const { t } = useTranslation()
  return (
    <dialog open className={styles.overlay} aria-labelledby="paused">
      <h2 id="paused" className={styles.title}>
        {t('ui.pause.title')}
      </h2>
      <Button onClick={onResume}>{t('ui.pause.resume')}</Button>
      <Button variant="secondary" onClick={onEndRound}>
        {t('ui.pause.endRound')}
      </Button>
    </dialog>
  )
}
