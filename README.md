<p align="center">
  <img src="public/icons/icon-192.png" alt="" width="96" height="96" />
</p>

<h1 align="center">Kolo Play</h1>

<p align="center">
  Party games for family and friends. One phone, passed around the table.<br />
  <em>Kolo</em> (коло) is Ukrainian for "circle": the people sitting around you.
</p>

<p align="center">
  <a href="https://kolo-play.ihor-shvets-dev.workers.dev/"><strong>Play it in your browser</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/home-uk.png" alt="Home screen in Ukrainian" width="260" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/game-en.png" alt="Game screen in English" width="260" />
</p>

## About

Kolo Play is a mobile-first web app for playing party games together in person.
The first release is built around **pass-and-play**: a single device goes around the
table, everything works offline, and there is no account to create.

- **Games in the first release:** Crocodile, Who's Closer, Spy
- **Next up:** Alias, Who's First, Guess the Word, Who Am I, Would You Rather
- **Languages:** Ukrainian (default) and English
- **Platforms:** installable web app (PWA) now; React Native / Expo apps for the App Store and Google Play later

> **Status:** early development. The app shell, theme, languages and offline support are in
> place; the games themselves are being built one at a time.

## Tech stack

| Area        | Choice                                                     | Why                                                                     |
| ----------- | ---------------------------------------------------------- | ----------------------------------------------------------------------- |
| UI          | [React 19](https://react.dev) + TypeScript                 | Strict types everywhere; the game logic will carry over to React Native |
| Build       | [Vite](https://vite.dev)                                   | Fast dev server, simple config                                          |
| Routing     | [React Router](https://reactrouter.com)                    | One route per screen, works with the offline app shell                  |
| i18n        | [i18next](https://www.i18next.com) + react-i18next         | Type-checked translation keys; every locale must match English          |
| Offline     | [vite-plugin-pwa](https://vite-pwa-org.netlify.app)        | Precaches the whole app so it runs with no network and can be installed |
| Styling     | CSS Modules + design tokens                                | No runtime cost; one place for the warm dark + bonfire palette          |
| Tests       | [Vitest](https://vitest.dev) + Testing Library             | Tests read like what a player does                                      |
| E2E tests   | [Playwright](https://playwright.dev)                       | Plays every game on an emulated phone against the production build      |
| Lint/format | [Oxlint](https://oxc.rs) + [Prettier](https://prettier.io) | Oxlint is the current Vite template default and runs in milliseconds    |
| CI          | GitHub Actions                                             | Typecheck, lint, format, test, build and e2e on every pull request      |

## Getting started

Requires Node.js 22 or later.

```bash
npm install
npm run dev
```

Open the printed URL. To try it on a phone on the same Wi-Fi, run `npm run dev -- --host`.

### Scripts

| Command            | What it does                                          |
| ------------------ | ----------------------------------------------------- |
| `npm run dev`      | Start the dev server                                  |
| `npm run build`    | Typecheck and build to `dist/` (with service worker)  |
| `npm run preview`  | Serve the production build locally                    |
| `npm test`         | Run the tests once (`npm run test:watch` to watch)    |
| `npm run test:e2e` | Run the Playwright tests against the production build |
| `npm run lint`     | Lint with Oxlint                                      |
| `npm run format`   | Format with Prettier                                  |
| `npm run check`    | Typecheck, lint, format check and tests: what CI runs |

## Project structure

```
src/
├── app/          # App root, routes and the shared layout
├── pages/        # One folder per screen (component, styles, tests)
├── components/   # Reusable UI pieces
├── games/        # Game catalogue; each game's logic will live in its own folder here
├── i18n/         # i18next setup, language detection, uk/en strings
├── styles/       # Design tokens and global styles
└── test/         # Test setup and helpers
e2e/              # Playwright tests: full games played on a phone-sized screen
mobile/           # iOS and Android app (Expo), sharing src/games and src/i18n
```

Unit and screen tests sit next to the code they cover (`*.test.ts(x)`). End-to-end tests
live in `e2e/` and run against `npm run build` output: run `npx playwright install chromium`
once, then `npm run build && npm run test:e2e`.

## Design

Warm and simple: a gray-black base with a bonfire accent in amber and orange, like
sitting around a fire with friends. All colors, spacing and type sizes are tokens in
[`src/styles/tokens.css`](src/styles/tokens.css).

## Roadmap

- [x] App shell: home screen, routing, Ukrainian/English, offline PWA, CI
- [ ] Crocodile
- [ ] Who's Closer
- [ ] Spy
- [x] Deploy the web app on Cloudflare Workers ([docs/deploy.md](docs/deploy.md))
- [ ] React Native / Expo app (started in [`mobile/`](mobile/), plan in [docs/mobile-app.md](docs/mobile-app.md))
