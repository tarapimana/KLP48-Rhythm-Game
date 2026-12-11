# SUPERSTAR KLP48

Mobile-first browser rhythm-game prototype, hosted independently through GitHub Pages.

## Current prototype

- `index.html` — responsive game UI and four-lane rhythm gameplay.
- `audio/kerana-ku-suka.mp3` — built-in playtest audio (existing repository asset).
- `superstar_klp48_github_pages_v03.zip` — preserved earlier project archive.

## Gameplay

- Four lanes with touch controls and D/F/J/K keyboard input.
- Easy, Normal and Hard chart density options.
- SUPER PERFECT, PERFECT, GOOD and MISS judgements.
- Score, combo, accuracy, chart progress and results summary.
- Best score and play count saved locally in the browser.

## Run locally

Serve the repository root using any static HTTP server, or open the deployed GitHub Pages URL. The audio path is relative: `audio/kerana-ku-suka.mp3`.

## GitHub Pages

This project remains a static site. In **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/(root)`, then save. Existing Pages configuration does not need to be recreated if it is already working.

## Important limitations

- This is a prototype; it does not yet have Supabase accounts, cloud saves, online leaderboards, card inventory, an admin dashboard, or a chart editor.
- Beat timestamps and lane patterns are prototype data and need chart verification and timing calibration.
- Best scores and play counts are local to each browser/device.
- The roster display is illustrative and should be verified before release.
- Ensure you have permission to publicly host and redistribute the audio recording and any future artwork.

## Project independence

This repository is separate from the Arkib KLP48 website and its backend. Do not add Arkib credentials or database configuration here.
