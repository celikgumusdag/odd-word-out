<div align="center">

<img src="logo.png" alt="Odd Word Out logo" width="160">

# Odd Word Out

**A pass-and-play party game for 3 to 20 players and one phone.**

Everyone gets a secret word. One person’s is different. Talk, vote and find them.

[**Play now**](https://celikgumusdag.github.io/odd-word-out/) · by [@celikgumusdag](https://github.com/celikgumusdag)

</div>

Version: 1.3.0

## Contents

- [Features](#features)
- [How to play](#how-to-play)
- [Getting started](#getting-started)
- [Deployment](#deployment)
- [Word bank](#word-bank)
- [Versioning](#versioning)
- [Project structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

## Features

- Private handoff screen before every word
- Discussion timer (1, 3 or 5 minutes) with ticking and a time’s-up alarm
- Editable word bank with swipe gestures, saved on the device
- Press-and-hold protection against cancelling a round by accident
- Mobile-first, installable, works offline, no build step

## How to play

1. Choose the number of players and start a round.
2. Pass the phone around. Each player reveals their word in secret, then taps **Next**.
3. Take turns giving one clue each, without saying your word.
4. Vote for a suspect, then tap **Reveal imposter**.

The imposter is not told they are the imposter. Listen carefully.

## Getting started

```bash
git clone https://github.com/celikgumusdag/odd-word-out.git
cd odd-word-out
python3 -m http.server 8000
```

Open <http://localhost:8000>. The app has no dependencies to install. Fonts load from Google Fonts, with a system fallback.

## Deployment

1. Push this folder, including the hidden `.github` folder, to the `main` branch of `celikgumusdag/odd-word-out`.
2. Open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The **Deploy to GitHub Pages** workflow publishes the game at <https://celikgumusdag.github.io/odd-word-out/>.

## Word bank

Use the built-in pairs or your own. Tap **Manage word bank** to add, edit or delete pairs. Swipe right on a pair to delete it, or left to edit it. **Reset to defaults** restores the original list.

Words are stored in your browser’s `localStorage` and are never uploaded.

## Versioning

Versions follow [Semantic Versioning](https://semver.org). The deploy workflow raises the patch number on every push to `main`. Change the major or minor number by hand in the `Version:` line above.

## Project structure

```text
.
├── .github/workflows/pages.yml   # Version bump and deployment
├── icons/                        # App icons and social preview
├── index.html                    # Page structure and metadata
├── styles.css                    # Theme
├── app.js                        # Game logic
├── sw.js                         # Offline support
├── manifest.webmanifest          # Install settings
├── logo.png                      # Welcome screen logo
├── favicon.ico
├── LICENSE
└── README.md
```

## Contributing

Issues and pull requests are welcome.

1. Fork the repository and create a branch.
2. Make your change and test it on a phone-sized screen.
3. Open a pull request describing what changed and why.

## License

Released under the [MIT License](LICENSE).
