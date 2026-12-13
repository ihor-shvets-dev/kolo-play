import type { LocationId } from '@shared/games/spy/locations/bank'
import { enLocations } from '@shared/games/spy/locations/en'
import { ukLocations } from '@shared/games/spy/locations/uk'
import { useLanguage } from '@/i18n/useLanguage'

/** Location names in the current UI language. */
export function useLocationName() {
  const locale = useLanguage()
  const names = locale === 'en' ? enLocations : ukLocations
  return { name: (id: LocationId) => names[id], locale }
}
