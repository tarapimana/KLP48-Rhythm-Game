# SUPERSTAR KLP48 — GitHub Pages Playtest v0.3

A standalone mobile-friendly rhythm-game playtest. It is separate from Arkib KLP48 and does not use Vercel, Supabase, Firebase, or an external audio upload.

## Files
- `index.html` — game interface and rhythm gameplay
- `audio/kerana-ku-suka.mp3` — built-in test track
- `.nojekyll` — disables GitHub Pages Jekyll processing

## Publish with GitHub Pages
1. Create a **new, separate GitHub repository** named `superstar-klp48-playtest`.
2. Choose **Public** if using GitHub Pages on the free GitHub plan. Remember that the source files and included audio will be publicly accessible.
3. Extract this ZIP.
4. Upload `index.html`, `.nojekyll`, and the `audio` folder to the repository root (not inside another nested folder).
5. In the repository, open **Settings → Pages**.
6. Under **Build and deployment**, choose **Deploy from a branch**.
7. Select branch **main** and folder **/(root)**, then save.
8. Wait for GitHub Pages to finish deploying. Open the published URL in **Safari** on your iPhone.

## iPhone play instructions
- Open the published Pages URL in Safari.
- Tap **PLAY SONG** once to start audio (iOS requires a user gesture for playback).
- Tap the four on-screen lane buttons to hit notes.
- Choose Easy, Normal, or Hard before starting.
- Keep the page open while playing.

## Test status and limitations
- This is an early playtest, not a finished commercial game.
- The beat timestamps are automatically detected and lane patterns are generated. Timing and chart quality still need human playtesting.
- The roster is a small sample, not a verified complete active roster.
- Scores are local to the browser session and are not protected against cheating.
- The recording is included because the project owner confirmed they have permission to publish it. Ensure that permission covers public web hosting and redistribution before keeping the repository public.

## Independence
This project has its own repository and static files. Do not connect it to the Arkib KLP48 repository or database.
