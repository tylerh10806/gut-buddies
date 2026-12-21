// The eater: a vinyl-toy kid who lifts each picked food to his mouth, chews,
// gulps, and pats a glowing tummy (where the gut buddies live). Made in the
// marketing studio's 2026-12-20-human-eater job; the timeline is a port of
// that job's tools/eater-proof.py ("lift" mode), which Tyler signed off on.
//
// The art is one sprite, assets/eater/kid.webp: 11 cells of 400x480 (2x),
// drawn into a 200x240 CSS box. No food is baked into the art: every food is
// the game's own sticker (photo, built-in shape or admin upload), placed in
// code, so anything in the catalog works.
//
// Kept gentle on purpose (it must never be scary for kids): the open mouth is
// plain pink with no teeth or tongue, and food is lifted, never thrown.
//
// Everything here is pure (no DOM): geometry, sticker fit, and the timeline as
// a list of per-frame states. src/screens/mouthScreen.js draws the states.

import { FOOD_BOUNDS } from "../data/foodBounds.js";

export const KID_SPRITE = "assets/eater/kid.webp";
export const BOX = { w: 200, h: 240 };

// Sprite cell order. K0 stand, K1 blink (arms down), K2 hands cupped,
// K3 hands up + mouth open, K4/K5 chew, K6 tummy pat; H2 = K2's front fingers
// (drawn over a held food), M3 = K3's mouth opening (a mask), B2 = K2 blink,
// S6 = K6's tee (a mask for the glow).
const CELLS = ["K0", "K1", "K2", "K3", "K4", "K5", "K6", "H2", "M3", "B2", "S6"];
export const cellIndex = (name) => CELLS.indexOf(name);

// Anchors in box CSS px, measured on the frames (the job's boy.json).
const PALM = { x: 117.0, y: 158.0 }; // K2: where a held food's bottom sits
const SLOT = { w: 64, h: 56 }; // a held food fits this
const SINK = { frac: 0.1, max: 6 }; // and sinks this far behind the fingers
const MOUTH = { x: 111.8, y: 106.7 }; // K3 mouth centre
const ENTRY = { w: 26.3, h: 12.9 }; // a food's size as it goes in
export const NECK = { x: 111.8, y: 128.7 };
export const GLOW = { x: 101.2, y: 168.3, r: 34, alpha: 0.6, color: "255, 184, 64" };
export const SPARKLES = [
  [100.8, 144.6],
  [119.2, 181.9],
  [117.1, 159.7],
];

// A food's visible outline in its art's 256-unit square. Photo stickers have
// measured outlines; built-in shapes and uploads use the whole square.
const WHOLE = { x: 0, y: 0, w: 256, h: 256, fill: null };
export function outlineOf(food, isPhoto) {
  return (isPhoto && FOOD_BOUNDS[food.id]) || WHOLE;
}

// Fit an outline into a box (CSS px). Returns the scale from art units to CSS
// px. Sparse stickers (a carrot fills little of its box) get a small boost so
// they read as big as round ones. Same function as the studio's tools/fit.js.
export function fitScale(b, box) {
  let s = Math.min(box.w / b.w, box.h / b.h);
  const fill = b.fill == null ? 1 : b.fill;
  s *= Math.min(1.15, Math.max(1, Math.sqrt(0.7 / fill)));
  return Math.min(s, (1.1 * box.w) / b.w, (1.1 * box.h) / b.h);
}

// The table in front of the kid (box px): its top edge crosses his shorts, below his palms
// (y 158) and the tee-masked tummy glow (y 168, r 34), so neither is ever covered.
export const TABLE_Y = 212;

// Where food j of n waits on the table in front of the kid, and its scale: same spacing and
// size as before, each sticker's bottom sunk 2px into the table top (UI studio, Tyler's
// "the food should be out on the table").
export function rowSpot(j, n, b) {
  const gap = Math.min(50, 280 / Math.max(n, 1));
  const s = Math.min(40 / b.w, 40 / b.h);
  return { x: 100 + (j - (n - 1) / 2) * gap, y: TABLE_Y + 2 - (b.h * s) / 2, s };
}

const easeIO = (u) => u * u * (3 - 2 * u);
const easeOut = (u) => 1 - (1 - u) * (1 - u);
function bez(p, u) {
  const m = 1 - u;
  const k = [m * m * m, 3 * m * m * u, 3 * m * u * u, u * u * u];
  return [0, 1].map((a) => k.reduce((sum, w, i) => sum + w * p[i][a], 0));
}

// One food: hop from the row into his cupped hands, lift to the open mouth
// while shrinking, go in (masked by the mouth, shrinking and darkening), then
// the mouth closes. Yields per-frame states.
function* foodStates(j, b, first, row, fps) {
  const fr = fitScale(b, SLOT);
  const frH = b.h * fr;
  const cx = PALM.x;
  const cy = PALM.y + Math.min(SINK.frac * frH, SINK.max) - frH / 2;
  const fe = fitScale(b, ENTRY);
  const T = first
    ? { hop: 0.3, lift: 0.38, inn: 0.14, close: 0.26 }
    : { hop: 0.2, lift: 0.24, inn: 0.14, close: 0.22 };
  const st = (frame, x, y, s, extra) => ({ frame, food: j, x, y, s, ...extra });

  // Hop: up off the table, then down into his palms from above. Lifted, never thrown.
  const p = [[row.x, row.y], [row.x, row.y - 50], [cx + (row.x - cx) * 0.3, cy - 30], [cx, cy]];
  let n = Math.round(T.hop * fps);
  for (let i = 0; i < n; i++) {
    const u = (i + 1) / n;
    const [x, y] = bez(p, easeIO(u));
    yield st("K2", x, y, row.s + (fr - row.s) * easeIO(u), { h2: u > 0.85, squash: u > 0.9 ? 0.92 : 1 });
  }
  yield st("K2", cx, cy, fr, { h2: true });

  // Lift: hands up, mouth open, the food rises into it.
  n = Math.round(T.lift * fps);
  for (let i = 0; i < n; i++) {
    const e = easeIO((i + 1) / n);
    yield st("K3", cx + (MOUTH.x - cx) * e, cy + (MOUTH.y - cy) * e, fr + (fe - fr) * e);
  }

  // In: clipped to the mouth opening, shrinking to 30% and darkening.
  n = Math.round(T.inn * fps);
  for (let i = 0; i < n; i++) {
    const u = (i + 1) / n;
    yield st("K3", MOUTH.x, MOUTH.y, fe * (1 - 0.7 * u), { mask: true, bright: 1 - 0.3 * u, sfx: i === 0 ? "chomp" : undefined });
  }

  // Close: chew once.
  n = Math.round(T.close * fps);
  for (let i = 0; i < n; i++) yield { frame: ["K4", "K5", "K4"][Math.min(2, Math.floor((i * 3) / n))] };
}

// The whole round, as a list of per-frame states at `fps`. outlines[j] is
// food j's outline. Each state: frame (sprite cell), plus optionally food (index)
// with x, y (outline centre, box px), s (art units -> px), h2, squash, mask,
// bright; eaten (row foods <= eaten are gone); stretch; trail 0..1; glow 0..1;
// fadeFrom + fade (crossfade the body from another frame); sfx.
export function buildTimeline(outlines, fps = 60) {
  const out = [];
  const n = outlines.length;
  for (let i = 0; i < Math.round(0.3 * fps); i++) out.push({ frame: "K2", eaten: -1 });
  outlines.forEach((b, j) => {
    for (const s of foodStates(j, b, j === 0, rowSpot(j, n, b), fps)) out.push({ ...s, eaten: j });
  });
  const done = n - 1;
  const chewStep = Math.max(1, Math.round(0.1 * fps));
  let prev = null;
  for (let i = 0; i < Math.round(0.6 * fps); i++) {
    const frame = ["K4", "K5"][Math.floor(i / chewStep) % 2];
    out.push({ frame, eaten: done, sfx: frame !== prev && frame === "K5" ? "chew" : undefined });
    prev = frame;
  }
  let m = Math.round(0.5 * fps);
  for (let i = 0; i < m; i++) {
    const u = (i + 1) / m;
    out.push({ frame: "K5", eaten: done, stretch: 1 + 0.03 * Math.sin(Math.PI * u), trail: u, sfx: i === 0 ? "gulp" : undefined });
  }
  m = Math.round(1.2 * fps);
  for (let i = 0; i < m; i++) out.push({ frame: "K6", eaten: done, glow: easeOut((i + 1) / m), sfx: i === 0 ? "sparkle" : undefined });
  for (let i = 0; i < Math.round(0.8 * fps); i++) out.push({ frame: "K6", eaten: done, glow: 1 });

  // Ease the arm swaps (hands up -> chewing -> cupped) with a short crossfade
  // of the body, about 80 ms, instead of a snap.
  const nf = Math.max(1, Math.round(0.08 * fps));
  for (let i = 1; i < out.length; i++) {
    const a = out[i - 1].frame;
    const c = out[i].frame;
    if ((a === "K3" && c === "K4") || (a === "K4" && c === "K2")) {
      for (let k = 0; k < nf && i + k < out.length && out[i + k].frame === c; k++) {
        out[i + k].fadeFrom = a;
        out[i + k].fade = (k + 1) / (nf + 1);
      }
    }
  }
  return out;
}

// The sparkle trail's dots, neck to tummy (box px).
export const TRAIL = Array.from({ length: 7 }, (_, i) => {
  const u = i / 6;
  return { u, x: NECK.x + (GLOW.x - NECK.x) * u + 6 * Math.sin(u * 6), y: NECK.y + (GLOW.y - NECK.y) * u };
});
