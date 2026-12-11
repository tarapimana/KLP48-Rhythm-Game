# SUPERSTAR KLP48

Mobile-first browser rhythm game, hosted independently through GitHub Pages.

## Structure

- `index.html` — screen shell (title, main menu, song library, credits, game).
- `css/style.css` — mobile-first UI and animations.
- `js/data.js` — song registry, difficulty meta and shared helpers.
- `js/charts.js` — static chart note data (no runtime note generation).
- `js/save.js` — versioned local save system (best scores, settings, stats).
- `js/game.js` — four-lane rhythm gameplay engine.
- `js/app.js` — navigation, song library, options and modals.
- `audio/kerana-ku-suka.mp3` — built-in playtest audio (existing repository asset).
- `assets/covers/` — original cover artwork created for this game.
- `superstar_klp48_github_pages_v03.zip` — preserved earlier project archive.

## Features (current phase)

- Title screen with fullscreen and landscape guidance.
- Main menu with points display, OPTION settings and navigation.
- Song library with cover art, title, artist, search and title sort.
- Song selection with Easy / Normal / Hard difficulty cards showing level, best score and clear status.
- Four-lane gameplay with touch lane pads and D/F/J/K keyboard input.
- SUPER PERFECT, PERFECT, GOOD and MISS judgements; score, combo, accuracy and progress display.
- Results screen with best-score tracking per song and difficulty.
- Best scores, play counts and settings saved locally in the browser.

## Roadmap

- Phase 2: manually authored, timing-verified charts per song and difficulty.
- Phase 3: My Cards collection and Daily rewards.
- Phase 4: Export / Import progress and UI polish.
- Phase 5: mobile, desktop and GitHub Pages testing pass.

## Run locally

Serve the repository root using any static HTTP server, or open the deployed GitHub Pages URL. All asset paths are relative.

## GitHub Pages

This project remains a static site. In **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/(root)`, then save. Existing Pages configuration does not need to be recreated if it is already working.

## Important limitations

- Charts are prototype data preserved from the v03 playtest build and still need manual authoring and timing calibration.
- Best scores, cards and settings are local to each browser/device.
- Ensure you have permission to publicly host and redistribute the audio recording and any future artwork.

## Project independence

This repository is separate from the Arkib KLP48 website and its backend. Do not add Arkib credentials or database configuration here.
