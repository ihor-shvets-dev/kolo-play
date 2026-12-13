# Kolo Play mobile

The iOS and Android app, built with Expo and React Native. It shares the game
rules, word lists and translations with the web app in `../src` through the
`@shared/*` import alias. See [docs/mobile-app.md](../docs/mobile-app.md) for the
design.

## Run it

```bash
cd mobile
npm install
npm start          # then scan the QR code with Expo Go, or press a / i for an emulator
```

The phone and the computer must be on the same Wi-Fi. If they can't see each
other, run `npx expo start --tunnel`. All eight games work in Expo Go; sounds
from the web version are short vibrations on phones.

## Scripts

```bash
npm run typecheck  # TypeScript
npm test           # screen tests (jest-expo + React Native Testing Library)
npm run bundle     # bundle the JavaScript for iOS and Android, like CI does
npm run check      # typecheck + tests
```

Lint and formatting run from the repo root (`npm run check` there covers this
folder too).

## Layout

```
src/app/          Expo Router routes (file name = URL, like the web app)
src/games/<id>/   the screen and hook for each game; rules come from @shared
src/components/   reusable mobile UI
src/i18n/         i18next setup over the shared locale files
src/theme/        design tokens and per-game accents (mirror the web CSS)
```
