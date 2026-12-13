# Mobile app plan (React Native + Expo)

Kolo Play ships as a mobile-first web app first, then as an iOS and Android app.
This document explains how the mobile app is built and how it shares code with
the web app. `mobile/` is an Expo app that plays all eight games in Expo Go,
using the web app's own rules, words and translations.

## Goals

- **One source of truth for the games.** Rules, word lists, translations and
  save formats are written once and used by both apps. A word added to
  Crocodile shows up on the web and on phones.
- **Same product promises.** Pass-and-play on one phone, fully offline, no
  accounts, no analytics. Ukrainian first, English second.
- **Native feel where it matters.** Haptics, the screen staying awake during a
  timer, tilting the phone in Who Am I, and the Android back button.
- **Small and readable.** This repo is a public portfolio, so the setup should be
  easy to follow and boring to maintain.

## Stack

| Concern    | Choice                                      | Why                                                                                  |
| ---------- | ------------------------------------------- | ------------------------------------------------------------------------------------ |
| Framework  | Expo SDK 58 (React Native 0.88, React 19)   | Managed native builds (EAS), over-the-air updates, no Xcode or Android Studio needed |
| Navigation | Expo Router                                 | File-based routes that mirror the web URLs (`/games/crocodile`) and deep links       |
| i18n       | i18next + react-i18next + expo-localization | The same setup and locale files as the web; device language picks the default        |
| Storage    | `expo-sqlite/localStorage/install`          | A synchronous `localStorage` on the phone, so shared storage code runs unchanged     |
| Styling    | `StyleSheet` + `mobile/src/theme/tokens.ts` | React Native has no CSS; tokens mirror `src/styles/tokens.css`                       |
| Tests      | jest-expo + React Native Testing Library    | Screens tested by role and accessible name, like the web tests                       |
| Builds     | EAS Build and EAS Submit (later)            | Cloud builds and store uploads; native folders are generated, never committed        |

## Sharing code with the web app

### What is shared

Everything in `src/` that has no DOM and no React:

- `src/games/<id>/` rules (pure functions over plain state, injected randomness)
- `src/games/<id>/storage.ts` save and load with validation
- `src/games/<id>/words/`, `categories/`, `questions/` content per language
- `src/games/registry.ts` the game catalogue
- `src/i18n/language.ts` and `src/i18n/locales/` every UI string

What is **not** shared: screens and CSS. A web `<button>` with CSS Modules and a
React Native `<Pressable>` with `StyleSheet` are different enough that sharing
them costs more than it saves. Each app keeps a thin hook (for example
`useCrocodile`) that connects the shared rules to React state.

### How it works today (no web files move)

`mobile/` is a separate npm project with its own `package.json` and lockfile.
It reaches into the web app's `src/` with an import alias:

```ts
import { reveal } from '@shared/games/crocodile/crocodile'
```

- `mobile/tsconfig.json` maps `@shared/*` to `../src/*` for the type checker.
- `mobile/metro.config.js` adds `../src` to Metro's `watchFolders`, so the
  bundler can see and live-reload those files. Expo reads the alias from
  `tsconfig.json` paths.
- Jest maps the same alias in `mobile/package.json`.

The web app does not know `mobile/` exists. Its build, lint config, tests and
e2e run exactly as before, so this lands without conflicts with open web PRs.

The one rule this adds: **shared files must not import React, the DOM or any
npm package.** They already follow it, because CLAUDE.md asked for game logic to
be pure TypeScript from the start.

### Where it should go next (decision for Ihor)

The cleaner end state is an npm workspaces monorepo:

```
packages/core/   rules, storage, content, registry, locales, design tokens
apps/web/        today's Vite app
apps/mobile/     today's mobile/ folder
```

Benefits: a real package boundary (lint can forbid DOM imports in `core`), one
`npm install`, and tests for shared logic run once. The cost is moving every
web file, which would conflict with every open web PR. Recommended timing: after
the current wave of web PRs merges, as one mechanical PR with no other changes.
Until then the `@shared` alias gives the same sharing with zero file moves.

## Language

The mobile app imports `src/i18n/locales/en.ts` and `uk.ts` directly, so the
type-checked keys and the natural Ukrainian copy are the same on both
platforms. The starting language follows the web rules: the player's saved
choice, then the phone's languages (from `expo-localization`), then Ukrainian.

## Offline and privacy

Word lists and translations are bundled into the app, the same as the web
service worker precaches them. The app makes no network calls. Saved progress
lives in a local SQLite file behind the `localStorage` API. For the stores this
means the App Store privacy label is "Data Not Collected" and the Google Play
data safety form is "No data collected or shared".

## Theming

`mobile/src/theme/tokens.ts` mirrors `src/styles/tokens.css`: warm gray-black
base, bonfire amber accent, never navy. `mobile/src/theme/gameThemes.ts` mirrors
`src/styles/game-themes.css`, giving each game its own accent (Crocodile green,
Spy manila and orange, Who's Closer blue and yellow, and so on) while the base
stays the same. The app is dark only (`userInterfaceStyle: "dark"`).

Next step: move the values into one `tokens.json` in shared code and generate
both the CSS variables and the TypeScript object from it, so the two cannot
drift.

## Phone-specific best practices per game

| Game             | On the phone                                                                                 |
| ---------------- | -------------------------------------------------------------------------------------------- |
| Crocodile        | Large word that auto-fits; light haptic on reveal so the actor knows the card flipped        |
| Who's Closer     | Native number keypad (`keyboardType="number-pad"`) instead of an on-screen pad               |
| Spy              | Card hidden again when the app goes to the background, so the next player cannot peek        |
| Alias            | Keep the screen awake during the round (`expo-keep-awake`); haptic on each word; timer beeps |
| Who's First      | Keep awake; big tap targets for "first" across the table                                     |
| Guess the Word   | Native keyboard with the language's alphabet                                                 |
| Who Am I         | Landscape lock for the forehead mode; tilt down for correct, up for skip (`expo-sensors`)    |
| Would You Rather | Swipe left or right to pick                                                                  |

Shared for every game: respect safe areas (notch and home bar), handle the
Android back button through Expo Router, keep tap targets at least 48 px, and
read every control with VoiceOver and TalkBack (`accessibilityRole`,
`accessibilityLabel`, `accessibilityState`).

## Testing

- Game logic stays covered once, by the web app's Vitest unit tests.
- Mobile screens get jest-expo and React Native Testing Library tests that play
  a round from the player's side, querying by role and accessible name.
- CI runs a `mobile` job: typecheck, tests, and a JavaScript bundle for iOS and
  Android (proves the shared files resolve without building native code).
- Later: one Maestro flow per game on an emulator, matching the Playwright e2e.

## Roadmap

Steps 1 to 3 are done: every game is playable on phones.

1. **Scaffold**: Expo app, home screen with the game list, Crocodile
   playable, shared rules and strings, tests and CI.
2. **Shared UI kit for mobile**: the same universal blocks the web is getting
   (player list, category picker, rules sheet, settings, results), with the same
   names and props, so each game screen ports quickly.
3. **First-release games**: Spy and Who's Closer, then Alias, Who's First, Guess
   the Word, Who Am I and Would You Rather.
4. **Store readiness**: app icon and splash from the web logo, bundle id,
   EAS project, TestFlight and Google Play internal testing.
5. **Monorepo move** (see above), when the web PRs are quiet.

## Open decisions

- **Monorepo timing**: keep the `@shared` alias for now, or move to workspaces
  after the open web PRs merge.
- **App ids**: `dev.koloplay.app` is a placeholder for the iOS bundle id and
  Android package. It is permanent once published, so pick it before the first
  store upload (for example a domain you own, reversed).
- **Store accounts**: Apple Developer Program (99 USD per year) and Google Play
  Console (25 USD once) are needed before TestFlight or Play internal testing.
