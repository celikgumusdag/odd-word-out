<div align="center">

<img src="logo.png" alt="Odd Word Out logo" width="160">

# Odd Word Out

**A pass-and-play word game for 3–20 people sharing one phone.**

Everyone receives a secret word. One player gets a different word. Give clues, discuss, and work out who is odd one out.

[**Play Odd Word Out**](https://celikgumusdag.github.io/odd-word-out/) · Created by [@celikgumusdag](https://github.com/celikgumusdag)

</div>

Version: 1.3.0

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
- No build step or third-party JavaScript dependencies.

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

The project is a static website. It does not require Node.js, package installation, or a build.

1. Clone the repository and enter its directory:

   ```bash
   git clone https://github.com/celikgumusdag/odd-word-out.git
   cd odd-word-out
   ```

2. Start a local web server with Python 3:

   ```bash
   python -m http.server 8000
   ```

   On Windows, you can use the Python launcher:

   ```powershell
   py -m http.server 8000
   ```

3. Open <http://localhost:8000> in a browser.

To stop the server, return to the terminal and press **Ctrl+C**.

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

The project is configured for GitHub Pages at <https://celikgumusdag.github.io/odd-word-out/>.

To deploy a fork:

1. Push the project to the `main` branch of your GitHub repository.
2. In the repository settings, enable GitHub Pages and select **GitHub Actions** as the source.
3. The workflow in `.github/workflows/pages.yml` builds the Pages artifact from the repository root and publishes it.

The workflow also increments the patch version in `README.md` and `app.js` on pushes to `main`. Running the workflow manually deploys the current version without incrementing it.

## Architecture

The app is a static, client-rendered site with no bundler or build step. `index.html` provides the shared document shell; the app loads the active screen's HTML fragment and stylesheet. `GameApp` coordinates navigation and shared browser events, while `GameState` owns the player count, word bank, and round. Screen classes handle their own rendering and interactions. Shared styling and state live in `styles/base.css` and `js/`.

Each screen's template, behavior, and styling are kept together by name in `pages/`, `js/screens/`, and `styles/screens/`. `sw.js` pre-caches these files so all screens are available after the first successful visit, including when the device is offline.

## Project structure

```text
.
├── .github/workflows/pages.yml   # Version update and GitHub Pages deployment
├── icons/                        # App, browser, and social preview icons
├── screenshots/                  # README screenshots of the game flow
├── pages/                        # One HTML template per game screen
├── styles/
│   ├── base.css                  # Shared theme and components
│   └── screens/                  # Screen-specific stylesheets
├── js/
│   ├── screens/                  # Object-oriented screen controllers
│   ├── GameApp.js                # App navigation and browser events
│   ├── GameState.js              # Word bank and round state
│   ├── Screen.js                 # Shared screen lifecycle
│   └── AudioManager.js           # Timer sounds
├── index.html                    # Shared document shell and metadata
├── app.js                        # JavaScript module entry point and version
├── sw.js                         # Offline asset caching
├── manifest.webmanifest          # Installable web app configuration
├── logo.png                      # Welcome screen logo
├── favicon.ico                   # Browser favicon
├── LICENSE                       # MIT license
└── README.md                     # Project documentation
```

## Contributing

Bug reports and pull requests are welcome. For a change:

1. Fork the repository and create a branch.
2. Make the change and test it in a browser, including a phone-sized viewport for interface updates.
3. Open a pull request describing the change and how it was tested.

## Versioning

Versions use [Semantic Versioning](https://semver.org/). The current version is listed near the top of this file. The deployment workflow automatically increments the patch version on pushes to `main`; update the major or minor version manually when preparing a corresponding release.

## License

This project is released under the [MIT License](LICENSE).
