# Lanternfox: source

The source of Lanternfox, a survive-until-dawn web game. The playable, installable build lives on the `gh-pages`
branch of this repository (https://trimtab08.github.io/LanternFox/). This `source` branch is the working copy.

## What is here
- `src/` the game: JavaScript files joined in the order listed in `build.py`, plus `index.html` and `style.css`.
  `src/pwa/` holds the extra files for the installable web app (manifest, offline worker, icons, font).
- `test/` Playwright test suites, one file per area of the game. `test/lib.js` opens the built game.
- `docs/` design notes. `lanternfox-design.md` is the running record of every change and why it was made.
- `build.py` builds `dist/index.html` (one self-contained file).
- `build_pwa.py` builds the installable web app into `dist/pwa/` and `dist/Lanternfox-web-app.zip`.
- `ref/` reference pictures and the script that embeds Hoshiko's render.

## Build
    python3 build.py                 # dist/index.html
    node test/pwa_icons.js           # only when the app icon should change
    python3 build_pwa.py             # dist/pwa and the zip (run build.py first)

## Test
The tests expect Playwright at `/opt/npm-tools/node_modules/playwright` and Chrome at `/usr/bin/google-chrome`
(the paths in Claude's cloud workspace; change them in `test/lib.js` elsewhere).

    node test/smoke.js
    node test/tutorial.js
    node test/soak.js                # about 13 minutes
    node test/fitpad.js && python3 build.py && node test/fitpad.js --check   # after changing sprite art

Do not rebuild `dist` while tests are running.

## Updating the live site
Build, copy `dist/pwa/.` over the files on `main`, commit, then push `main` and `main:gh-pages`.

## Not in this branch
Generated builds (`dist/`), screenshots, the Steam page drafts and clips, the shelved painted-art sheets, and
old backups. They are large and can be made again.
