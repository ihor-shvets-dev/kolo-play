import { useTranslation } from 'react-i18next'
import type { LocationId } from '../../games/spy/locations/bank'
import { enLocations } from '../../games/spy/locations/en'
import { ukLocations } from '../../games/spy/locations/uk'

/** Location names in the current UI language. */
export function useLocationName() {
  const { i18n } = useTranslation()
  const names = i18n.language === 'en' ? enLocations : ukLocations
  return { name: (id: LocationId) => names[id], locale: i18n.language }
}
