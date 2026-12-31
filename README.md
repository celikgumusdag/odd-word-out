<p align="center">
  <img src="docs/logo.png" alt="" width="112">
</p>

<h1 align="center">Odd Word Out</h1>

<p align="center">
  <a href="https://github.com/celikgumusdag/odd-word-out/blob/main/package.json"><img src="docs/badges/version.svg" alt="Version"></a>
  <a href="https://github.com/celikgumusdag/odd-word-out/blob/main/VERSIONS.md"><img src="docs/badges/version-notes.svg" alt="Version notes"></a>
</p>

<p align="center">
  A pass-and-play word game for 3 to 20 people sharing one phone.<br>
  Everyone gets the same secret word, except one. Give clues and find the odd one out.
</p>

<p align="center">
  <a href="https://celikgumusdag.github.io/odd-word-out/"><img src="docs/play.svg" alt="Play it" width="180"></a>
</p>

<p align="center">
  <br>
  <a href="https://github.com/celikgumusdag/odd-word-out/actions/workflows/test.yml"><img src="https://raw.githubusercontent.com/celikgumusdag/odd-word-out/badges/ci.svg" alt="CI status"></a>
  <a href="https://github.com/celikgumusdag/odd-word-out/actions/workflows/deploy.yml"><img src="https://raw.githubusercontent.com/celikgumusdag/odd-word-out/badges/deploy.svg" alt="Deploy status"></a>
  <br>
</p>

<p align="center">
  <a href="https://vite.dev"><img src="docs/badges/vite.svg" alt="Vite version"></a>
  <a href="https://www.typescriptlang.org"><img src="docs/badges/typescript.svg" alt="TypeScript version"></a>
</p>

## Screenshots

### Phone

| Welcome | Choose players | Private handoff | Secret word |
| :---: | :---: | :---: | :---: |
| <img src="screenshots/welcome.jpg" alt="Odd Word Out welcome screen" width="160"> | <img src="screenshots/player-selector.jpg" alt="Player count selection screen" width="160"> | <img src="screenshots/word-selector.jpg" alt="Private handoff screen for Player 1" width="160"> | <img src="screenshots/word-reveal-player-1.jpg" alt="Player 1 privately viewing their word" width="160"> |

| Discuss | Vote one by one | The reveal | Words and scores |
| :---: | :---: | :---: | :---: |
| <img src="screenshots/discuss.jpg" alt="Discussion screen with timer controls" width="160"> | <img src="screenshots/vote.jpg" alt="Player 1 choosing which player to vote for" width="160"> | <img src="screenshots/reveal.jpg" alt="All cards turned over, showing the imposter" width="160"> | <img src="screenshots/round-result.jpg" alt="Round result showing both words and the scores" width="160"> |

| Imposter mode on | The imposter’s card | Both words at the end |
| :---: | :---: | :---: |
| <img src="screenshots/imposter-mode.jpg" alt="Player count screen with the imposter box ticked" width="160"> | <img src="screenshots/imposter-card.jpg" alt="Card telling Player 2 they are the imposter" width="160"> | <img src="screenshots/imposter-result.jpg" alt="Round result showing both words and the scores" width="160"> |

### Tablet

| Choose players | Vote one by one | The reveal | Words and scores |
| :---: | :---: | :---: | :---: |
| <img src="screenshots/tablet-player-selector.jpg" alt="Player count selection on a tablet" width="200"> | <img src="screenshots/tablet-vote.jpg" alt="Voting on a tablet" width="200"> | <img src="screenshots/tablet-reveal.jpg" alt="The reveal on a tablet" width="200"> | <img src="screenshots/tablet-round-result.jpg" alt="Round result on a tablet" width="200"> |

## The game

Made for phones and tablets. It works in a desktop browser too.

Odd Word Out is a social deduction game designed for a group gathered around a single phone. There are no accounts, sign-ups, or companion devices. At the start of each round, the game assigns most players the same word and one player a related but different word. The different-word player is the imposter.

By default the imposter is not told their role. They must listen to the clues and blend in, while everyone else tries to identify the player whose word does not match.

Tick **Imposter knows they’re the imposter** before the first round, or next to **Play again** after any round, to change that: the imposter’s card then says **Imposter** above their own word, which hints at the topic. The choice is remembered.

### How to play

1. Select **Start playing**, choose a group size from 3 to 20, enter names if you like, and select **Start round**.
2. Pass the phone to each player in turn. The player taps **Reveal my word**, reads it privately, and taps **Next**. Keep the screen hidden from everyone else during each handoff.
3. Once everyone has seen a word, take turns giving one clue about it without saying the word itself.
4. Discuss the clues, then tap **Start voting**. Pass the phone around once more: each player votes for one of the others.
5. The player with the most votes is named, and then all the cards turn over at once. After a tie, everyone votes again.
6. Compare both words and see the scores.

### Points

| Result | Points |
| --- | --- |
| You voted for the imposter | 1 |
| Everyone except the imposter voted for the imposter | 5 each, instead of 1 |
| You were the imposter and the table chose someone else | 3 |

After a tie only the last vote counts. A correct vote counts even when the table chose someone else. Scores add up over the rounds until you tap **Reset scores** on the player screen.

The game can be played without a timer, or the group can use the discussion timer to keep the round moving.

### Features

- Supports 3–20 players on one device.
- Private handoff screens help keep each player's word secret.
- Optional player names; without one you are simply Player 1, Player 2 and so on.
- Private votes, a card reveal and a running score.
- Built-in discussion timer with 1-, 3-, and 5-minute options, pause/resume, ticking, and a time-up alarm.
- Customizable word pairs: add, edit, delete, or draw a new random selection.
- A press-and-hold cancel control helps prevent accidentally ending a round.
- Installable as a web app in supported browsers.
- Works offline after the app has been loaded and its files cached by the browser.
- No third-party JavaScript in the game itself.

### Install on a device

The site includes a web app manifest and icons. On browsers that support the native install prompt, an **Install as app** button appears on the welcome screen when the browser determines the app can be installed. Follow the browser's prompt to add it to the device.

If the button is not available, use the browser's own **Install app** or **Add to Home Screen** option if offered. Browser support and install requirements vary; installation is generally available from the deployed HTTPS site and may also be available from `localhost`.

### Word bank and saved data

The game comes with 250 related Turkish word pairs. The word bank holds a random selection of 50 of them, and chance decides which word of each pair is the imposter's. A pair stays away until most of the bank has been played. Choose **Manage word bank** to add or edit a pair, delete individual pairs, or tap **Reset to random** to swap the whole bank for 50 other pairs. Swipe right on a pair to delete it or left to edit it on touch-enabled devices.

The word bank, recently used pairs, player names, scores and the imposter setting are saved in the browser's `localStorage` on that device. They are not uploaded to a game server. Clearing the browser's site data will remove them. If browser storage is unavailable, changes may only last for the current session.

### Offline support and privacy

There is no account system or game backend. Player names, words, votes and scores stay in the browser. The service worker caches essential app files after the first successful visit and uses the network first when online, allowing the game to continue offline after those files have been cached.

The page loads its display font from Google Fonts when a network connection is available; a system font is used as a fallback. The game itself does not depend on that font being available.

## Local development

See [REQUIREMENTS.md](REQUIREMENTS.md) for everything you need.

You need Node.js 22.12 or newer.

```bash
git clone https://github.com/celikgumusdag/odd-word-out.git
cd odd-word-out
npm ci
npm run dev
```

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Development server with instant reload |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serves the production build, including the service worker |
| `npm run lint` / `npm run format` | Check or fix style with Biome |
| `npm run typecheck` | TypeScript in strict mode |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright; run `npx playwright install chromium` once) |

## Architecture

The game is plain TypeScript with no UI framework, built with Vite. Dependencies point inwards: screens use components and the domain, and the domain knows nothing about the DOM.

```mermaid
flowchart TD
  main --> App
  App --> Router
  Router --> Screens
  Screens --> Components
  Screens --> Domain["Domain: GameState, Players, Settings, WordBank, Round, Ballot, Verdict, CountdownTimer"]
  App --> Services["Services: storage, random, sounds, install, network, service worker"]
  Domain --> Services
```

- **Screens** extend one `Screen` base class that handles markup, styles and lifecycle. Timers registered through it are cleared when the screen is left.
- **Components** are reusable behaviours: hold to cancel, tap twice to confirm, swipe actions.
- **Domain** classes receive storage, randomness and time from outside, so they are tested without a browser.
- **Offline play:** the build compiles `src/sw/sw.ts` and fills in the list of files to cache.

### Project structure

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

## Support

<p align="center">Enjoying the game? You can support its development.</p>

<p align="center">
  <a href="https://github.com/sponsors/celikgumusdag"><img src="docs/sponsor.svg" alt="Sponsor me" width="180"></a>
</p>
