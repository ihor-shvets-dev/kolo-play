# CLAUDE.md

Guidance for AI coding agents (Claude Code and others) working in this repository.

## Product context

Razom (Ukrainian «Разом», "together") is a mobile-first party-games app for family and friends. First release mode
is **pass-and-play**: one device passed around the table, fully offline, no accounts.
Audience is worldwide, Ukrainian first. UI languages: Ukrainian (default) and English.

This repo is also the author's public portfolio. Recruiters read it, so keep the code
clean, small and easy to follow. Prefer clarity over cleverness.

## Commands

```bash
npm run dev          # dev server
npm run check        # typecheck + lint + format check + tests (run before every commit)
npm test             # unit and screen tests only
npm run test:e2e     # Playwright e2e on a phone viewport (needs `npm run build` first)
npm run format       # fix formatting
npm run build        # production build with service worker
```

## Architecture

- `src/app/` holds the router (`routes.tsx`) and `RootLayout`. Routes are a plain
  `RouteObject[]` so tests can mount them with `createMemoryRouter`.
- `src/pages/<Name>Page/` holds one screen each: `Name.tsx`, `Name.module.css`, `Name.test.tsx`.
- `src/components/<Name>/` holds reusable UI, same file layout as pages.
- Setup and menu screens are built from shared blocks, never per-game copies: `ScreenLayout`,
  `StepHeader`, `GameIntro`, `SettingsSection`, `Stepper`, `OptionGroup`, `Toggle`,
  `CategoryPicker`, `TextField`, `FormError`, `Button`, `ActionBar` and `PlayerList`.
  A word on a game's card is always a `CardWord`, which sizes it so it never breaks.
  There is no rules block: a game explains itself in one or two plain sentences in its
  tagline, and per mode in the mode's description. Shared strings live
  under `ui.*` in the locales. A game recolours a `Button` by setting `--button-bg`/`--button-fg`.
- `src/games/registry.ts` is the game catalogue. Game ids are kebab-case and double as
  URL slugs (`/games/whos-closer`) and translation keys (`games.whos-closer.name`).
- Files under `src/games/`, `src/layout/` and `src/i18n/locales/` stay free of React, the DOM
  and npm imports, so game rules are plain TypeScript that is easy to test and reuse.
- `src/updates/` registers the service worker and reloads into a new release on the home
  screen or from Settings › About, never mid-game. Settings shows the `package.json`
  version plus the build's commit; bump the version for notable releases.
- `src/i18n/` holds i18next setup. `locales/en.ts` is the source of truth for keys; other
  locales are typed as `Translation`, so a missing key is a compile error.

## Rules

- **No hard-coded UI text.** Every user-facing string goes through `t()` and must exist in
  both `en.ts` and `uk.ts`. Write natural Ukrainian, not a word-for-word translation.
- **Colors and spacing come from `src/styles/tokens.css`.** Do not add raw hex values in
  components. The palette is a warm gray-black base with amber/orange accents.
  Never use a navy or blue-tinted dark theme.
- **Each game has its own glow.** `src/styles/game-themes.css` overrides the accent tokens
  (`--color-accent`, `--color-accent-2`, `--gradient-accent`, `--glow-*`) per game, keyed by
  `data-game`, which `GamePage` sets on `<html>`. Game screens use the tokens, never fixed
  game colours, and the gray-black base never changes.
- **Mobile-first.** Design for a ~390px wide phone held in portrait; tap targets at least
  44px (`--tap-target`). On a phone the whole page scrolls, header included, without
  bouncing, and a screen's main buttons sit in an `ActionBar` at the very bottom,
  after the content (never floating over it).
- **Desktop is balanced and centred.** From `64rem` wide, screens stay centred at a
  comfortable width (`--content-max-width`, `--wide-max-width`, `--page-max-width`), never
  stretched edge to edge. One column when the content fits; two only when they are real
  halves (a game and its `ScoreBoard side`, a winner and the table). Every screen should
  fit 1440×790 (a MacBook Air browser window) without scrolling; the root font size in
  `global.css` follows the window's height, so sizes in rem keep fitting. On a phone, settings that
  don't fit (settings plus categories) split into two steps with `useSplitSettings`. Each
  game's play screens get one `@media (min-width: 64rem)` block at the end of the game's
  CSS module. Playwright runs every spec on a phone and on a 1440×900 desktop.
- **Offline and private by default.** No network calls, analytics or accounts in game
  flows. Anything a game needs (word lists, locations) ships with the app.
- **Accessible.** Use semantic HTML and real buttons and links. Tests query by role and
  accessible name, which keeps this honest.
- **TypeScript strictness.** No `any`, no non-null assertions to silence errors. Use
  `import type` for type-only imports (enforced by lint).
- **Tests.** Cover game logic with unit tests (pure functions, no React) and screens
  with Testing Library from the player's point of view. Use `renderRoute()` from
  `src/test/renderRoute.tsx` for screen tests. Every game also gets one happy-path
  Playwright test in `e2e/<id>.spec.ts` that plays a full round on a phone viewport.

## Adding a game

1. Add its id to `GAME_IDS` and an entry to `GAMES` in `src/games/registry.ts`.
2. Add `games.<id>.name` and `games.<id>.description` to every locale.
3. Put the game's logic in `src/games/<id>/` as pure, tested TypeScript (state + rules),
   separate from its React screens.
4. Give it a colour theme in `src/styles/game-themes.css` (`[data-game='<id>']`).
5. Flip its `status` to `'available'` when it is playable.

## Tooling notes

- Linting is Oxlint (`.oxlintrc.json`), formatting is Prettier (`.prettierrc.json`).
- `scripts/generate-icons.mjs` regenerates the PNG app icons from `public/favicon.svg`
  (needs Playwright). Rerun it whenever the logo changes.
