# Stress-Buster

A cartoon stress-relief PWA for office life. Pick the made-up colleague who bugs you, then:

- **Slap the Colleague**: tap his cheeks. Combos make him dizzy.
- **Splat Attack**: a shooting gallery with custard pies, paintballs and rubber chickens. Don't hit Donut Dana.
- **Yell at the Pests**: hold to charge a rant (or use the mic in the installed app) and blow their hair off.
- **Smash the Inbox**: 30 seconds of whack-a-ping. Spare the paycheck.

Everything is plain HTML, CSS and JavaScript, with no build step. All art is SVG, and all sound is synthesised with Web Audio.

## Run locally
    python3 -m http.server 8080   # then open http://localhost:8080

## Install as an app
Live at https://abtalks-ops.github.io/stress-buster/ (GitHub Pages, deployed from `main`). Any HTTPS static host works too.
- Android or desktop Chrome/Edge: the "Install app" button appears on the home screen.
- iPhone: tap Share, then "Add to Home Screen".
The service worker (`sw.js`) caches the app shell and fonts, so it works offline after the first visit. Bump `VERSION` in `sw.js` when you ship changes.

## Layout
    builder.html          character builder (customise your colleague)
    index.html            views (home + 4 games), SVG symbols
    css/app.css           styles (light and dark)
    js/core.js            SB: storage, sound, particles, toasts, rage meter, router, character helpers
    js/characters.js      SBChar: character format, presets, renderer (replaceable by the character builder)
    js/games/*.js         one file per game, each registers SB.games.<hash> = {enter, leave}
    js/app.js             home screen, target picker, install prompt, service worker registration
    manifest.webmanifest, sw.js, icons/

## Character contract (shared with the character builder)
- Storage: localStorage `sb.characters` (array of saved characters) and `sb.activeCharacter` (id).
- `SBChar.render(char, {expression})` returns a full `<svg class="sbchar" viewBox="0 0 300 360">` string.
- Inside it, games use: `.c-head` (rotates, origin 150 250), `.c-hair` (flies off), `.c-face` (hit zone), `.c-marks` (sticker layer for splats and handprints).
- `SBChar.express(svgEl, expression, {side, splat, color})` swaps the face in place. Expressions: idle, smug, hit, dizzy, shocked, splat.
- `SBChar.list()`, `get(id)`, `active()`, `setActive(id)` (fires `sb:characterchange`), `line(char, kind)`.
- Characters with `nice: true` are decoys and never targets.
Games only call these through `SB.charSvg`, `SB.face` and `SB.line` in core.js, so a different SBChar build drops in without changes.
