# BINTANG RITMA KLP48

Mobile-first browser rhythm game, hosted independently through GitHub Pages.

## Structure

- `index.html` — screen shell (title, stage menu, song select, cards, daily, credits, game).
- `css/style.css` — mobile-first UI and animations.
- `js/data.js` — song registry, difficulty meta and shared helpers.
- `js/charts.js` — static chart note data (no runtime note generation).
- `js/cards.js` — card pool (separate from song data), rarity meta, grant and daily logic.
- `js/save.js` — versioned local save system (points, best scores, cards, daily, settings).
- `js/game.js` — six-lane rhythm gameplay engine.
- `js/app.js` — navigation, song select, cards, daily, options and modals.
- `audio/kerana-ku-suka.mp3` — built-in playtest audio (existing repository asset).
- `assets/covers/` — original cover artwork created for this game.
- `assets/cards/` — card artwork: member portraits in `members/` (from the project owner's "Member Kabesha" photo set) plus original rarity art.
- `superstar_klp48_github_pages_v03.zip` — preserved earlier project archive.

## Features (current phase)

- Title screen with a fanned member lineup, fullscreen and landscape guidance.
- Home screen with a rotating featured-member hero (deterministic sample of the SSR card pool) and player level bar.
- Main menu with points display, OPTION settings and navigation.
- Song select: a slanted song list (search, title sort, clear diamonds, best score) beside a detail plate with the jacket, Easy / Normal / Hard tabs, level stars, the member staged for that chart, best score / accuracy / max combo / plays and START LIVE. Arrow keys walk the list and the difficulty tabs, Enter starts the live.
- Hand-designed phrase-based charts (intro / verse / chorus / bridge structure) stored as static note data.
- Six-lane gameplay with touch lane pads and S/D/F/J/K/L keyboard input, on a stage layout with note gauge, combo states and judgement feedback. Charts are built from the four-lane authored bed and slide across all six lanes.
- SUPER PERFECT, PERFECT, GOOD and MISS judgements; score, combo, accuracy and progress display.
- AUDIO OFFSET setting (ms) to compensate for device audio latency.
- Results screen with best-score tracking per song and difficulty.
- Points wallet earned from plays, first clears and daily packs (legacy best scores migrate into it).
- Daily rewards: once-a-day pack of points + 3 cards with streak bonuses and a tap-to-flip reveal.
- My Cards: 60-card pool (20 members x R/SR/SSR) using member portrait art, with rarity and generation (2nd / graduated) filters, locked silhouettes and card details.
- EXPORT / IMPORT PROGRESS in OPTION: move best scores, cards, points, daily streak and settings between devices, with strict validation before import.
- Best scores, cards, points and settings saved locally in the browser.

## Charts

Charts live in `js/charts.js` as literal `[timeSeconds, lane]` note arrays — the game never generates notes at runtime. Note times sit on the song's beat grid derived from the v03 audio beat analysis (~107.6 BPM); lane patterns are hand-designed phrase motifs scaled per difficulty. To adjust a chart, edit the note array directly. Charts still need a human playtest pass to verify timing against the mix and calibrate patterns.

## Roadmap

- Phase 2 remaining: human playtest pass to verify chart timing and patterns.
- Phase 5: mobile, desktop and GitHub Pages testing pass.

## Run locally

Serve the repository root using any static HTTP server, or open the deployed GitHub Pages URL. All asset paths are relative.

## GitHub Pages

This project remains a static site. In **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/(root)`, then save. Existing Pages configuration does not need to be recreated if it is already working.

## Important limitations

- Charts are hand-designed on the audio's beat grid but still need human playtest verification and calibration.
- Best scores, cards and settings are local to each browser/device.
- Ensure you have permission to publicly host and redistribute the audio recording and any future artwork.

## Project independence

This repository is separate from the Arkib KLP48 website and its backend. Do not add Arkib credentials or database configuration here.
