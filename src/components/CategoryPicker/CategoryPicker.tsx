import type { CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { balancedColumns } from '../../layout/balancedColumns'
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

/** Rows hold 2 tiles on a phone and up to 6 on a wide screen; CSS picks by the card's width. */
const COLUMN_STEPS = [2, 3, 4, 5, 6] as const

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
  const tiles = [...items, ...extras]
  // Balanced rows for every width the card can have: 9 tiles are 3×3 rather than 6 + 3.
  const columns = Object.fromEntries(
    COLUMN_STEPS.map((max) => [`--columns-${max}`, balancedColumns(tiles.length, max)]),
  ) as CSSProperties

  return (
    <SettingsSection
      title={title}
      className={styles.picker}
      style={columns}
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
        {tiles.map((item) => (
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
