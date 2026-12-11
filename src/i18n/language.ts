export const SUPPORTED_LANGUAGES = ['uk', 'en'] as const
export type Language = (typeof SUPPORTED_LANGUAGES)[number]

/** Ukrainian first: used when neither a saved choice nor the browser gives a supported language. */
export const DEFAULT_LANGUAGE: Language = 'uk'

const STORAGE_KEY = 'kolo-play.language'

export function isSupportedLanguage(value: unknown): value is Language {
  return SUPPORTED_LANGUAGES.includes(value as Language)
}

/** Picks the UI language: the player's saved choice, then the browser's languages, then the default. */
export function detectLanguage(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
  browserLanguages: readonly string[] = globalThis.navigator?.languages ?? [],
): Language {
  const saved = safely(() => storage?.getItem(STORAGE_KEY))
  if (isSupportedLanguage(saved)) return saved

  for (const tag of browserLanguages) {
    const base = tag.toLowerCase().split('-')[0]
    if (isSupportedLanguage(base)) return base
  }
  return DEFAULT_LANGUAGE
}

export function saveLanguage(
  language: Language,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
): void {
  safely(() => storage?.setItem(STORAGE_KEY, language))
}

/** localStorage throws in some private-browsing modes; the app must keep working without it. */
function safely<T>(read: () => T): T | undefined {
  try {
    return read()
  } catch {
    return undefined
  }
}
