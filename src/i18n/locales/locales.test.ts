import { describe, expect, it } from 'vitest'
import { GAME_IDS } from '../../games/registry'
import { resources } from '..'

function leafKeys(value: object, prefix = ''): string[] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === 'object' && child !== null
      ? leafKeys(child, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  )
}

describe('locales', () => {
  const englishKeys = leafKeys(resources.en.translation).sort()

  it.each(Object.keys(resources))('%s has exactly the English keys', (language) => {
    const translation = resources[language as keyof typeof resources].translation
    expect(leafKeys(translation).sort()).toEqual(englishKeys)
  })

  it('has strings for every game in the registry', () => {
    for (const id of GAME_IDS) {
      expect(englishKeys).toContain(`games.${id}.name`)
      expect(englishKeys).toContain(`games.${id}.description`)
    }
  })
})
