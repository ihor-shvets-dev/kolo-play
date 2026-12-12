import { useTranslation } from 'react-i18next'
import { SettingsSection } from '../SettingsSection/SettingsSection'
import styles from './CategoryPicker.module.css'

export interface CategoryItem<T> {
  id: T
  name: string
  emoji: string
}

interface CategoryPickerProps<T> {
  title: string
  items: readonly CategoryItem<T>[]
  selected: readonly T[]
  onChange: (selected: T[]) => void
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
      hint={t('ui.selectedCount', {
        selected: selected.filter((id) => allIds.includes(id)).length,
        total: items.length,
      })}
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
            <span className={styles.emoji} aria-hidden="true">
              {item.emoji}
            </span>
            <span className={styles.name}>{item.name}</span>
          </button>
        ))}
      </div>
    </SettingsSection>
  )
}
