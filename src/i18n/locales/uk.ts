import type { Translation } from './en'

export const uk: Translation = {
  app: {
    name: 'Kolo Play',
  },
  home: {
    heroTitle: 'Граймо разом',
    heroSubtitle: 'Ігри для компанії рідних і друзів. Один телефон, що йде по колу.',
    title: 'Оберіть гру',
    playersCount: '{{min}}–{{max}} гравців',
    playersCountMin: 'від {{min}} гравців',
  },
  games: {
    crocodile: {
      name: 'Крокодил',
      description: 'Покажіть слово без жодного звуку. Решта вгадує.',
    },
    'whos-closer': {
      name: 'Хто ближче',
      description: 'Вгадуйте числа про світ. Найближча відповідь виграє раунд.',
    },
    spy: {
      name: 'Шпигун',
      description: 'Усі знають локацію, крім шпигуна. Знайдіть його, поки він не здогадався.',
    },
  },
  game: {
    comingSoon: 'Скоро буде',
    comingSoonDescription: 'Ми ще працюємо над цією грою. Заходьте згодом!',
    backToGames: 'До списку ігор',
  },
  crocodile: {
    levels: {
      label: 'Складність слів',
      easy: 'Легкі',
      medium: 'Середні',
      hard: 'Складні',
    },
    levelName: {
      easy: 'Легкий рівень',
      medium: 'Середній рівень',
      hard: 'Складний рівень',
    },
    card: {
      hint: 'Торкніться екрана, щоб побачити слово',
      note: 'Дивиться тільки той, хто показує',
      closedLabel: 'Закрита картка. Торкніться, щоб побачити слово',
      wordLabel: 'Слово: {{word}}',
    },
    guessed: 'Вгадали!',
    skip: 'Інше слово',
    score: 'Вгадано: {{score}}',
    reset: 'Почати заново',
  },
  notFound: {
    title: 'Сторінку не знайдено',
    description: 'Ця сторінка відійшла від вогнища.',
    backHome: 'На головну',
  },
  language: {
    label: 'Мова',
    uk: 'Українська',
    en: 'English',
  },
}
