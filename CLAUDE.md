# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Gut Buddies is a browser-only kids' nutrition game with no build step, no bundler, and no package manager — plain ES modules loaded directly by the browser via `<script type="module">`. There are two entry pages:

- `index.html` → `src/main.js` — the game itself.
- `admin.html` → `src/admin.js` — a food-catalog editor (add/edit/delete foods, upload art, adjust nutrition values).

## Running it

Local dev server (serves the repo root on port 8731, with caching disabled so edits show up immediately):

```
python3 devserver.py          # port 8731
python3 devserver.py 8815    # another port
```

The dev server answers 404 for anything whose path has a part starting with a dot (`.git`, `.env`), however it is encoded, and leaves such names out of folder listings.

Docker (nginx serving the static files on host port 8730):

```
docker compose up
```

There is no build/lint/test tooling in this repo — no package.json, no test runner. Verify changes by loading the page in a browser.

## Architecture

**Rendering pattern**: no framework. Every `screens/*.js` module exports a `render*(container, props)` function that does `container.innerHTML = ...` and then attaches event listeners to the resulting DOM. `src/main.js` is the router/controller: it holds the mutable `round`/`pageIndex` state and calls the right `render*` function in response to user actions (`onPick`, `onNext`, `onChewDone`, etc). There's no virtual DOM or component tree — screens fully re-render on every state change.

**Game flow** (driven from `src/main.js`): title → pick (repeated across `CONFIG.PAGES` pages, picking `PICKS_PER_PAGE` foods per page from a shuffled grid) → mouth (the eater eats the six foods) → reveal (score → gut buddy, shown taking its place on the collection shelves) → collection. `renderRoundShell` wraps only the pick screen, with a lunchbox (`pickTray.js`) as the round's progress; the mouth and reveal screens fill the page.

**Onboarding** (`src/screens/onboardingScreen.js`): a 4-step tutorial shown once before a first-time player's first round. `startRound` in `main.js` checks `hasSeenOnboarding()` and detours through it; the title screen's "How to Play" button replays it and returns to the title. Both finishing and skipping call `markOnboardingSeen()`, which sets `gutBuddies.onboarded` in `localStorage` (deliberately localStorage, not the sessionStorage the collection uses, so it survives across visits). Step 1 is an interactive gate — Next stays disabled until the player taps `demoTarget` foods (`min(PICKS_PER_PAGE, catalog size)`, capped so a trimmed admin catalog can't make the gate unsatisfiable). Demo foods come from the live catalog via `getFoods()`, and the steps reuse real game art (`renderFoodArt`, the exported `eaterStill` from `mouthScreen.js`, `buddyImg`) rather than bespoke tutorial art.

**Game rules/scoring** (`src/state/game.js`): a round is 3 pages, 2 picks per page (6 foods total), each page's food pool excludes foods already picked earlier in the round. Score = sum of picked foods' hidden `value` (1-10 each, so max 60). `resolveBuddy` maps the score to a tier via `buddyForScore` in `src/data/gutBuddies.js` (10 tiers, `minScore` ascending, highest matching tier wins). Collection of earned buddies persists in `sessionStorage` (`gutBuddies.collection`); if the browser blocks or refuses that write, the round still reaches the buddy and the collection is kept for the page only (`pageOnly` in `game.js`).

**Food catalog** (`src/data/`): `foods.js` is the hardcoded default list (id, name, 1-10 `value` hidden from the player, tooltip `fact`, and `art`). `foodStore.js` is the actual read path the game uses — `getFoods()` reads from `localStorage` (`gutBuddies.foods`) if the admin page has ever saved edits, otherwise falls back to the `foods.js` defaults. Admin edits (`admin.html`/`src/admin.js`) go entirely through `foodStore.js` and only ever touch `localStorage`, never the source file. A write the browser refuses is caught and nothing is half saved. The page tells full storage from blocked storage with a tiny test write (`whyFailed`) and says the true cause in plain words: for a save, in the message above Save (the form keeps what was typed and Save stays in view); for a delete, in the food's own row; for a reset, under its button. The same failure twice shows a visible change. An edit keeps a food's uploaded picture unless a new one is chosen — "Reset to Defaults" just clears that localStorage key.

**Art system** (`src/art/foodShapes.js`): a food's `art` field is either `{ type: "shape", shape, color }`, rendered by looking up a named builder function that returns inline SVG paths tinted by `color`/`shade()`, or `{ type: "image", src }`, a data URL (the admin page resizes uploads client-side onto a canvas before storing them). `SHAPE_LIST` in this file is the set of built-in shape templates offered in the admin UI.

**Audio** (`src/audio/sounds.js`): procedural sound effects via the Web Audio API (noise bursts + oscillators) — no audio files.

**Food photo stickers** (`assets/foods/<id>.webp`): one 256px die-cut photo sticker per default food id, made in the marketing studio (`/root/projects/marketing-subagent/content/gut-buddies/jobs/2026-12-20-food-art-brainstorm`). `renderFoodArt` shows the photo only while a food's art is still its default shape and color, so an admin recolor falls back to the SVG shape; uploads render in a white sticker frame.

**Buddy art** (`src/art/buddyArt.js`, `assets/buddies/`): pre-rendered vinyl-toy images, one 320px WebP per buddy id, plus grey silhouettes for locked buddies in `assets/buddies/locked/`. Each image is a square frame; `FEET` in `buddyArt.js` is the row (of 1024) where the buddy's feet touch the ground, so shelves can stand them on the wood. The art was made in the marketing studio (`/root/projects/marketing-subagent/content/gut-buddies/jobs/2026-12-19-buddy-character-redesign` and `.../2026-12-19-buddy-shelf`); that shelf job's `tools/export-game-assets.py <repo>` regenerates `assets/`.

**Collection shelves** (`src/screens/buddyShelves.js`): two generated wooden shelves (`assets/shelf/shelf-a.webp`, `shelf-b.webp`), 5 buddies each in tier order, used by both the reveal screen and the collection screen. `SHELVES` holds geometry measured from the shelf images (plank ends, the stand line on the top surface, the plate line on the front edge) as percentages, so everything scales with the image. Unlocked buddies stand on the wood with a name plate; locked ones are silhouettes over a blank plate. Names show only on shelves 800px or wider (CSS); on smaller ones the plates look blank and the name is kept for screen readers. Muck, Peb, Flare and Nova are mirrored (`MIRRORED`) for variety. On the reveal screen the earned buddy's slot glows and pops in, the same for a new and a repeat buddy (`highlightId`); the hop is on the stage, not on the shelf. A buddy earned more than once has a count badge. The shelf images are scaled whole, never tiled.

**The eater** (`src/art/kidEater.js`, `src/screens/mouthScreen.js`, `assets/eater/kid.webp`): a vinyl-toy kid who lifts each picked food to his open mouth, chews, gulps (a sparkle trail runs to his tummy) and pats a glowing tummy, then the round moves to the reveal. Made in the marketing studio (`/root/projects/marketing-subagent/content/gut-buddies/jobs/2026-12-20-human-eater`); Tyler's mom asked for something human-looking so kids connect what they eat to their body. The sprite is 11 cells of 400x480 shown in a 200x240 box (frames K0-K6, front fingers H2, mouth mask M3, blink B2, tee mask S6). No food is baked into the art: each food is the game's own art, sized by its real outline (`src/data/foodBounds.js` for photo stickers, the whole square otherwise) and placed in code, so admin uploads work too. `kidEater.js` is pure (geometry, fit, and the timeline as per-frame states, ported from the studio job's `tools/eater-proof.py`); `mouthScreen.js` draws the states with requestAnimationFrame. Skip, or tapping the stage, goes to the end; reduced motion gets a simple version. Keep it gentle: plain pink open mouth with no teeth or tongue, and food is lifted, never thrown (thrown food is a choking cue).

**On a phone's home screen** (`manifest.webmanifest`, the tags in `index.html`, `assets/icons/`): added to a home screen, the game opens full screen with its own icon. Paths are relative, so it works from a subfolder such as GitHub Pages' `/gut-buddies/`; only the link preview's tags (`og:url`, `og:image`) need the full address, so change them if the game moves. Nothing is saved for offline use (no service worker). The iPhone status bar is `default` (dark text on cream) and `assets/icons/launch/` holds a plain cream launch picture per iPhone screen size, so opening doesn't flash white. `--safe-t`, `--safe-r`, `--safe-b` and `--safe-l` in `styles/main.css` keep the page clear of the notch and the home bar: use them for anything placed at a screen edge. There is no Back button in full screen, so every page needs its own way back to the game. The icon is Flare; the UI studio's `/root/projects/ui-studio/content/gut-buddies/jobs/2026-12-21-home-screen/tools/make-icons.py A <repo>` makes every size (`B` is Starbeam, `C` is Zippy Zog), and `pictures.mjs` there makes the preview. A new file beside `index.html` must be added to the `Dockerfile`, which copies the top-level files by name.

**Look and feel** (`styles/main.css`, `src/ui/kit.js`): one `:root` token block (colours, 5 text sizes, 2 weights, 7 spacings, motion); Fredoka and Nunito are self-hosted in `assets/fonts/`, each with its OFL license text beside it. `kit.js` holds the icons, `label(icon, word)`, token readers (`ms`, `token`), the page turn between screens (`turnPage`; a fade under reduced motion) and the rules for impatient presses, which work together: (1) a run of presses no more than 1.2 s apart belongs to the step it began on, so the rest of it (`leftover`) never skips the eating or the reveal; (2) the buttons that end a step come after a hold (`HOLD_MS`): Yum yum! is `disabled` until then, Skip and the reveal's two buttons are `hidden` with their place kept (`showWhenReady`, which also waits until nobody has pressed there, or pressed Enter or Space, for 1.2 s). On the reveal only, tapping in the buttons' place can hold them back for 4 s at most (`maxWait` in `showWhenReady`, `MAX_WAIT_MS`); Skip has no limit, because the meal ends by itself. A button that looks live always takes the press. A held key repeating never presses a button (`watchPresses`). The pick screen needs 6 foods; with fewer, `notEnoughScreen.js` is shown. The reveal (`revealScreen.js`) is a dark stage with a peek, a hop and a chime, and a new tap on the page skips to its end; the first-time peek is dropped for a repeat buddy (`goReveal` in `main.js` computes `isNew` before adding to the collection). On the mouth screen Skip comes 1.5 s after "Yum yum!", in the place of the heading and its line, never where "Yum yum!" was.
