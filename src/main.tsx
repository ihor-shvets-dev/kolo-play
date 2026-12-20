import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { unlockAudio } from './feedback/feedback'
import './i18n'
import './styles/global.css'
import { startAppUpdates } from './updates/appUpdate'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element #root not found')

// Browsers only let sound start from a tap or key press, so wake the audio up on each one.
window.addEventListener('pointerdown', unlockAudio, { passive: true })
window.addEventListener('keydown', unlockAudio, { passive: true })

startAppUpdates()

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
