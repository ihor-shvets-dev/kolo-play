import type { Language } from '../../i18n/language'
import type { Alphabet } from './whosFirst'

/**
 * Letters a word can reasonably start with. Rare ones are off by default.
 * Ukrainian is from the original prototype.
 */
export const ALPHABETS: Readonly<Record<Language, Alphabet>> = {
  uk: {
    common: 'А Б В Г Д Е Ж З І К Л М Н О П Р С Т У Ф Х Ц Ч Ш Я'.split(' '),
    hard: 'Ґ Є И Ї Й Ю Щ'.split(' '),
  },
  en: {
    common: 'A B C D E F G H I L M N O P R S T W'.split(' '),
    hard: 'J K Q U V X Y Z'.split(' '),
  },
}
