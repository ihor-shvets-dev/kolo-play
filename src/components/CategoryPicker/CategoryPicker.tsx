import { useTranslation } from 'react-i18next'
import { SettingsSection } from '../SettingsSection/SettingsSection'
import styles from './CategoryPicker.module.css'

export interface CategoryItem<T> {
  id: T
  name: string
  emoji?: string
  /** How many words, questions or places the category holds. */
  count?: number
}

interface CategoryPickerProps<T> {
  title: string
  items: readonly CategoryItem<T>[]
  selected: readonly T[]
  onChange: (selected: T[]) => void
  /** Shown under the title, e.g. "120 words". Defaults to "3 of 8 selected". */
  summary?: string
  /** Tiles after the categories that "Select all" leaves alone, like "Your own words". */
  extras?: readonly CategoryItem<T>[]
  /** Custom toggling, for games where some tiles exclude others. */
  toggle?: (selected: readonly T[], id: T) => T[]
}

function toggleOne<T>(selected: readonly T[], id: T): T[] {
  return selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]
}

/**
 * Choose any number of categories (topics, themes, location sets).
 * Every game with categories uses this same grid and "Select all" action.
 */
export function CategoryPicker<T extends string>({
  title,
  items,
  selected,
  onChange,
  summary,
  extras = [],
  toggle = toggleOne,
}: CategoryPickerProps<T>) {
  const { t } = useTranslation()
  const allIds = items.map((item) => item.id)
  const allSelected = allIds.every((id) => selected.includes(id))

  return (
    <SettingsSection
      title={title}
      aside={
        <button
          type="button"
          className={styles.all}
          onClick={() => onChange(allSelected ? [] : allIds)}
        >
          {allSelected ? t('ui.clearAll') : t('ui.selectAll')}
        </button>
      }
      hint={
        summary ??
        t('ui.selectedCount', {
          selected: selected.filter((id) => allIds.includes(id)).length,
          total: items.length,
        })
      }
    >
      <div className={styles.grid}>
        {[...items, ...extras].map((item) => (
          <button
            key={item.id}
            type="button"
            className={styles.tile}
            aria-pressed={selected.includes(item.id)}
            onClick={() => onChange(toggle(selected, item.id))}
          >
            {item.emoji && (
              <span className={styles.emoji} aria-hidden="true">
                {item.emoji}
              </span>
            )}
            <span className={styles.text}>
              <strong>{item.name}</strong>
              {item.count !== undefined && <small>{item.count}</small>}
            </span>
          </button>
        ))}
      </div>
    </SettingsSection>
  )
}
