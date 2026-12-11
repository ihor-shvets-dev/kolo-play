/**
 * English strings. This file is the source of truth for translation keys:
 * every other locale must match its shape (enforced by the `Translation` type).
 */
export const en = {
  app: {
    name: 'Kolo Play',
  },
  home: {
    heroTitle: 'Play together',
    heroSubtitle: 'Party games for family and friends. One phone, passed around the table.',
    title: 'Pick a game',
    playersCount: '{{min}}–{{max}} players',
    playersCountMin: '{{min}}+ players',
  },
  games: {
    crocodile: {
      name: 'Crocodile',
      description: 'Act out the word without a sound. The rest of the table guesses.',
    },
    'whos-closer': {
      name: "Who's Closer",
      description: 'Guess numbers about the world. The closest answer wins the round.',
    },
    spy: {
      name: 'Spy',
      description: 'Everyone knows the place except the spy. Find them before they find out.',
    },
  },
  game: {
    comingSoon: 'Coming soon',
    comingSoonDescription: "We're still building this game. Check back soon!",
    backToGames: 'Back to games',
  },
  notFound: {
    title: 'Page not found',
    description: 'This page wandered off from the campfire.',
    backHome: 'Go home',
  },
  language: {
    label: 'Language',
    uk: 'Українська',
    en: 'English',
  },
} as const

type DeepStringify<T> = { [K in keyof T]: T[K] extends string ? string : DeepStringify<T[K]> }

export type Translation = DeepStringify<typeof en>
