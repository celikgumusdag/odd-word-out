<div align="center">

<img src="public/logo.png" alt="Odd Word Out logo" width="160">

# Odd Word Out

[![CI status](https://img.shields.io/github/actions/workflow/status/celikgumusdag/odd-word-out/test.yml?branch=main&label=CI&logo=githubactions&logoColor=white)](https://github.com/celikgumusdag/odd-word-out/actions/workflows/test.yml)
[![Deploy status](https://img.shields.io/github/actions/workflow/status/celikgumusdag/odd-word-out/deploy.yml?branch=main&label=Deploy&logo=githubactions&logoColor=white)](https://github.com/celikgumusdag/odd-word-out/actions/workflows/deploy.yml)
[![Version](https://img.shields.io/github/package-json/v/celikgumusdag/odd-word-out?label=version&color=f59e0b)](https://github.com/celikgumusdag/odd-word-out/commits/main)
![No UI framework](https://img.shields.io/badge/framework-none-success)
[![Vite version](https://img.shields.io/github/package-json/dependency-version/celikgumusdag/odd-word-out/dev/vite?label=Vite&logo=vite&logoColor=white&color=646cff)](https://vite.dev)
[![TypeScript version](https://img.shields.io/github/package-json/dependency-version/celikgumusdag/odd-word-out/dev/typescript?label=TypeScript&logo=typescript&logoColor=white&color=3178c6)](https://www.typescriptlang.org)

**A pass-and-play word game for 3–20 people sharing one phone.**

Everyone receives a secret word. One player gets a different word. Give clues, discuss, and work out who is odd one out.

[**Play Odd Word Out**](https://celikgumusdag.github.io/odd-word-out/) · Created by [@celikgumusdag](https://github.com/celikgumusdag)

</div>

## Contents

- [About the game](#about-the-game)
- [How to play](#how-to-play)
- [Features](#features)
- [Screenshots](#screenshots)
- [Run locally](#run-locally)
- [Install on a device](#install-on-a-device)
- [Word bank and saved data](#word-bank-and-saved-data)
- [Offline support and privacy](#offline-support-and-privacy)
- [Deployment](#deployment)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Contributing](#contributing)
- [Versioning](#versioning)
- [License](#license)

## About the game

Odd Word Out is a social deduction game designed for a group gathered around a single phone. There are no accounts, sign-ups, or companion devices. At the start of each round, the game assigns most players the same word and one player a related but different word. The different-word player is the imposter.

The imposter is not told their role. They must listen to the clues and blend in, while everyone else tries to identify the player whose word does not match.

## How to play

1. Select **Start playing**, choose a group size from 3 to 20, and select **Start round**.
2. Pass the phone to each player in turn. The player taps **Reveal my word**, reads it privately, and taps **Next**. Keep the screen hidden from everyone else during each handoff.
3. Once everyone has seen a word, take turns giving one clue about it without saying the word itself.
4. Discuss the clues and point to the person you suspect.
5. Tap **Reveal imposter** to see who had the different word and compare both words.

The game can be played without a timer, or the group can use the discussion timer to keep the round moving.

## Features

- Supports 3–20 players on one device.
- Private handoff screens help keep each player's word secret.
- Built-in discussion timer with 1-, 3-, and 5-minute options, pause/resume, ticking, and a time-up alarm.
- Customizable word pairs: add, edit, delete, or restore the built-in list.
- A press-and-hold cancel control helps prevent accidentally ending a round.
- Installable as a web app in supported browsers.
- Works offline after the app has been loaded and its files cached by the browser.
- No third-party JavaScript in the game itself.

## Screenshots

The main game flow, shown on a phone-sized screen:

<table>
  <tr>
    <td align="center"><img src="screenshots/welcome.jpg" width="160" alt="Odd Word Out welcome screen"><br><sub>Welcome</sub></td>
    <td align="center"><img src="screenshots/player-selector.jpg" width="160" alt="Player count selection screen"><br><sub>Choose players</sub></td>
    <td align="center"><img src="screenshots/word-selector.jpg" width="160" alt="Private handoff screen for Player 1"><br><sub>Private handoff</sub></td>
    <td align="center"><img src="screenshots/word-reveal-player-1.jpg" width="160" alt="Player 1 privately viewing their word"><br><sub>Secret word</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="screenshots/word-reveal-player-3.jpg" width="160" alt="Player 3 privately viewing their word"><br><sub>Another player's word</sub></td>
    <td align="center"><img src="screenshots/discuss-and-vote.jpg" width="160" alt="Discussion and vote screen with timer controls"><br><sub>Discuss and vote</sub></td>
    <td align="center"><img src="screenshots/round-result.jpg" width="160" alt="Round result showing the imposter and both words"><br><sub>Round result</sub></td>
    <td></td>
  </tr>
</table>

## Run locally

You need Node.js 22.12 or newer.

```bash
git clone https://github.com/celikgumusdag/odd-word-out.git
cd odd-word-out
npm ci
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with instant reload |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serves the production build (including the service worker) |
| `npm run lint` / `npm run format` | Check or fix style with Biome |
| `npm run typecheck` | TypeScript in strict mode |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright; run `npx playwright install chromium` once) |

## Install on a device

The site includes a web app manifest and icons. On browsers that support the native install prompt, an **Install as app** button appears on the welcome screen when the browser determines the app can be installed. Follow the browser's prompt to add it to the device.

If the button is not available, use the browser's own **Install app** or **Add to Home Screen** option if offered. Browser support and install requirements vary; installation is generally available from the deployed HTTPS site and may also be available from `localhost`.

## Word bank and saved data

The built-in word bank contains related word pairs. The first word in a pair is given to most players; the second is given to the imposter. Choose **Manage word bank** to add or edit a pair, delete individual pairs, or restore the defaults. Swipe right on a pair to delete it or left to edit it on touch-enabled devices.

The word bank and recently used pairs are saved in the browser's `localStorage` on that device. They are not uploaded to a game server. Clearing the browser's site data will remove them. If browser storage is unavailable, changes may only last for the current session.

## Offline support and privacy

There is no account system or game backend. Player counts, words, and round assignments stay in the browser. The service worker caches essential app files after the first successful visit and uses the network first when online, allowing the game to continue offline after those files have been cached.

The page loads its display font from Google Fonts when a network connection is available; a system font is used as a fallback. The game itself does not depend on that font being available.

## Deployment

Two separate workflows handle every push to `main`:

| Workflow | What it does |
| :--- | :--- |
| [Test](.github/workflows/test.yml) | Lint, types, unit and browser tests. Also runs on pull requests |
| [Deploy](.github/workflows/deploy.yml) | Starts once Test has passed: raises the patch version, builds and publishes to GitHub Pages |

Nothing is published if a check fails. To publish `main` again without a new version, run Deploy by hand from the Actions tab.

To deploy a fork, enable GitHub Pages in the repository settings and select **GitHub Actions** as the source.

## Architecture

The game is plain TypeScript with no UI framework, built with Vite. Dependencies point inwards: screens use components and the domain, and the domain knows nothing about the DOM.

```mermaid
flowchart TD
  main --> App
  App --> Router
  Router --> Screens
  Screens --> Components
  Screens --> Domain["Domain: GameState, WordBank, Round, CountdownTimer"]
  App --> Services["Services: storage, random, sounds, install, network, service worker"]
  Domain --> Services
```

- **Screens** extend one `Screen` base class that handles markup, styles and lifecycle. Timers registered through it are cleared when the screen is left.
- **Components** are reusable behaviours: hold to cancel, tap twice to confirm, swipe actions.
- **Domain** classes receive storage, randomness and time from outside, so they are tested without a browser.
- **Offline play:** the build compiles `src/sw/sw.ts` and fills in the list of files to cache.

## Project structure

```text
src/
├── app/          # Composition root, router, screen registry
├── screens/      # One class per game screen
├── components/   # Reusable interface behaviours
├── domain/       # Game rules and state
├── services/     # Browser APIs behind small interfaces
├── config/       # Rules and the built-in word bank
├── templates/    # HTML of each screen
├── styles/       # Shared theme and one stylesheet per screen
├── sw/           # Service worker
└── main.ts       # Entry point
public/           # Icons, logo and web app manifest
tests/unit/       # Vitest
tests/e2e/        # Playwright
```

## Contributing

Bug reports and pull requests are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md).

## Versioning

Versions use [Semantic Versioning](https://semver.org/). `package.json` holds the version, and the badge at the top reads it from there. Each deployment raises the last number by one (1.0.1, 1.0.2, 1.0.3) in a commit of its own, so run `git pull` before your next push. For a bigger step, run `npm version minor --no-git-tag-version` (or `major`) and commit; the deployment then adds its patch step on top.

## License

This project is released under the [MIT License](LICENSE).
