import { renderFoodArt } from "../art/foodShapes.js";
import { allPicks } from "../state/game.js";
import { label, ms, leftover, showWhenReady, HOLD_MS } from "../ui/kit.js";
import { playChomp, playGulp, playSparkle, resumeAudio } from "../audio/sounds.js";
import {
  KID_SPRITE,
  BOX,
  GLOW,
  NECK,
  SPARKLES,
  TRAIL,
  buildTimeline,
  cellIndex,
  outlineOf,
  rowSpot,
} from "../art/kidEater.js";

// The eating screen: the picked foods wait on the table in front of the kid; on
// "Yum yum!" he eats them one by one (see src/art/kidEater.js for the art and
// the timeline), then a sparkle trail runs to his glowing tummy and the round
// moves on to the reveal. While he eats there is a "Skip" (the same skip as a tap
// on the kid) in the heading's place, away from where "Yum yum!" was. The stage scales as a whole (--eat-scale, never over 2x).

const FPS = 60;
const ART = 96; // foods are rendered at this size and scaled in place
const STAGE = { w: 300, h: 272, boxX: 50, boxY: 10 }; // the foods are on the table now, not over his head

const cellPos = (name) => `${-cellIndex(name) * BOX.w}px 0`;

// The kid on his own, for the onboarding preview. frame: a sprite cell name.
export function eaterStill(frame = "K2") {
  return `<div class="eater-still" role="img" aria-label="A smiling kid ready to eat"><div class="eater-body" style="background-position:${cellPos(frame)}"></div></div>`;
}

export function renderMouthScreen(container, { round, onChewDone }) {
  const picks = allPicks(round);
  const foods = picks.map((f) => {
    const html = renderFoodArt(f, ART);
    return { html, b: outlineOf(f, html.includes("food-photo")) };
  });
  container.innerHTML = `
    <div class="card mouth-scene" id="mouth-scene">
      <h2 class="plate heading" tabindex="-1">Time to eat!</h2>
      <p class="lede">Gut buddies live in your tummy. Let's eat!</p>
      <div class="eater-wrap">
      <div class="eater-stage" id="eater-stage" style="width:${STAGE.w}px;height:${STAGE.h}px">
        <div class="eater-box idle" style="left:${STAGE.boxX}px;top:${STAGE.boxY}px">
          <div class="eater-body cur" role="img" aria-label="A smiling kid ready to eat"></div>
          <div class="eater-body prev" aria-hidden="true"></div>
          <div class="eater-trail">${TRAIL.map((d) => `<i style="left:${d.x}px;top:${d.y}px"></i>`).join("")}</div>
          <div class="eater-glow"></div>
          <div class="eater-sparkles" aria-hidden="true">${SPARKLES.map(([x, y]) => `<span style="left:${x}px;top:${y}px">✦</span>`).join("")}</div>
          <div class="eater-table" aria-hidden="true"></div>
          <div class="eater-fly">${foods.map((f) => `<div class="eater-food">${f.html}</div>`).join("")}</div>
          <div class="eater-hands"></div>
          <div class="eater-mouthclip"></div>
        </div>
      </div>
      </div>
      <div class="actions">
        <button class="btn keep-place" id="chew-btn" disabled>${label("spoon", "Yum yum!")}</button>
      </div>
      <button class="btn secondary keep-place eat-skip" id="skip-btn" hidden>${label("skip", "Skip")}</button>
    </div>
  `;

  const scene = container.querySelector("#mouth-scene");
  const stage = scene.querySelector("#eater-stage");
  const box = stage.querySelector(".eater-box");
  const body = box.querySelector(".eater-body.cur");
  const prev = box.querySelector(".eater-body.prev");
  const fly = box.querySelector(".eater-fly");
  const clip = box.querySelector(".eater-mouthclip");
  const hands = box.querySelector(".eater-hands");
  const glow = box.querySelector(".eater-glow");
  const sparkles = [...box.querySelectorAll(".eater-sparkles span")];
  const dots = [...box.querySelectorAll(".eater-trail i")];
  const els = [...box.querySelectorAll(".eater-food")];
  const btn = container.querySelector("#chew-btn");
  const skipBtn = container.querySelector("#skip-btn");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The crossfade layer only shows below the neck, so arms ease while the
  // face swaps clean (blending the face would show two sets of eyes).
  const neckFade = `linear-gradient(to bottom, transparent ${NECK.y - 6}px, #000 ${NECK.y + 6}px)`;
  prev.style.maskImage = neckFade;
  prev.style.webkitMaskImage = neckFade;

  // Place food element j: outline centre at (x, y) box px, s = px per art unit.
  function place(j, x, y, s, { sx = 1, sy = 1, bright = 1 } = {}) {
    const el = els[j];
    const b = foods[j].b;
    const u = ART / 256;
    const ox = (b.x + b.w / 2) * u;
    const oy = (b.y + b.h / 2) * u;
    const k = s / u;
    el.style.transformOrigin = `${ox}px ${oy}px`;
    el.style.transform = `translate(${x - ox}px, ${y - oy}px) scale(${k * sx}, ${k * sy})`;
    el.style.filter = `${bright !== 1 ? `brightness(${bright}) ` : ""}drop-shadow(0 ${1 / k}px ${1 / k}px rgba(0,0,0,0.18))`;
  }

  function draw(st) {
    body.style.backgroundPosition = cellPos(st.frame);
    body.style.transform = st.stretch ? `scaleY(${st.stretch})` : "";
    if (st.fadeFrom) {
      prev.style.backgroundPosition = cellPos(st.fadeFrom);
      prev.style.opacity = 1 - st.fade;
      prev.style.display = "block";
    } else prev.style.display = "none";

    els.forEach((el, j) => {
      if (j === st.food) {
        const parent = st.mask ? clip : fly;
        if (el.parentNode !== parent) parent.appendChild(el);
        el.style.visibility = "visible";
        const sq = st.squash && st.squash !== 1;
        place(j, st.x, st.y, st.s, { sx: sq ? 1.04 : 1, sy: st.squash || 1, bright: st.bright || 1 });
      } else if (j > st.eaten) {
        if (el.parentNode !== fly) fly.appendChild(el);
        el.style.visibility = "visible";
        const r = rowSpot(j, els.length, foods[j].b);
        place(j, r.x, r.y, r.s);
      } else el.style.visibility = "hidden";
    });
    hands.style.display = st.h2 ? "block" : "none";

    const t = st.trail || 0;
    dots.forEach((d, i) => (d.style.opacity = t > 0 && TRAIL[i].u <= t ? 1 : 0));
    const g = st.glow || 0;
    glow.style.opacity = g;
    if (g > 0) {
      const r = GLOW.r * (0.6 + 0.4 * g);
      glow.style.background = `radial-gradient(circle ${r}px at ${GLOW.x}px ${GLOW.y}px, rgba(${GLOW.color}, ${GLOW.alpha}), rgba(${GLOW.color}, 0))`;
    }
    sparkles.forEach((sp, i) => {
      sp.style.opacity = g > i / 4 ? Math.min(1, (g - i / 4) * 2) : 0;
      sp.style.fontSize = `${12 * (0.6 + 0.4 * g)}px`;
    });
  }

  const SFX = { chomp: () => playChomp(), chew: () => playChomp(0.4), gulp: playGulp, sparkle: playSparkle };

  // Waiting: hands cupped, gentle breathing (CSS), a blink now and then: the screen's one
  // idle motion (motion.md rule 5), stopped by the tap and after --idle-max; none at all
  // under reduced motion (the blink included).
  draw({ frame: "K2", eaten: -1 });
  let started = false;
  const blink = reduced
    ? null
    : setInterval(() => {
        if (started || !body.isConnected) return clearInterval(blink);
        body.style.backgroundPosition = cellPos("B2");
        setTimeout(() => !started && (body.style.backgroundPosition = cellPos("K2")), 140);
      }, 3500);
  const stopIdle = () => {
    clearInterval(blink);
    box.classList.remove("idle");
  };
  setTimeout(stopIdle, ms("--idle-max"));

  // Enable the button once the sprite is decoded (no blank frames), with a
  // fallback so a slow decode never blocks the round, and not before its hold (ui/kit.js):
  // it looks unavailable until a tap works.
  const readyAt = performance.now() + HOLD_MS.eat;
  let ready = false;
  const enable = () => {
    if (ready) return;
    ready = true;
    setTimeout(() => (btn.disabled = false), Math.max(0, readyAt - performance.now()));
  };
  const img = new Image();
  img.src = KID_SPRITE;
  (img.decode ? img.decode() : Promise.resolve()).then(enable, enable);
  setTimeout(enable, 1500);

  // Reduced motion: no flying; each food just leaves the row as he eats.
  function reducedTimeline() {
    const out = [];
    const hold = (n, s) => {
      for (let i = 0; i < n; i++) out.push({ ...s, sfx: i === 0 ? s.sfx : undefined });
    };
    foods.forEach((_, j) => {
      hold(15, { frame: "K3", eaten: j, sfx: "chomp" });
      hold(10, { frame: "K4", eaten: j });
    });
    hold(60, { frame: "K6", eaten: foods.length - 1, glow: 1, sfx: "sparkle" });
    return out;
  }

  // Plays a list of states at FPS. Skip goes to the end, and so does tapping the kid, unless
  // the tap is the rest of the run that pressed "Yum yum!" (ui/kit.js).
  function play(states) {
    return new Promise((resolve) => {
      let t0 = null;
      let last = -1;
      let skip = false;
      const began = performance.now();
      stage.addEventListener("click", () => leftover(began) || (skip = true));
      skipBtn.addEventListener("click", () => (skip = true));
      const tick = (now) => {
        if (!stage.isConnected) return resolve(false);
        if (t0 === null) t0 = now;
        const i = skip ? states.length - 1 : Math.min(states.length - 1, Math.floor(((now - t0) / 1000) * FPS));
        if (i !== last) {
          if (!skip) for (let k = last + 1; k <= i; k++) if (states[k].sfx) SFX[states[k].sfx]();
          draw(states[i]);
          last = i;
        }
        if (i >= states.length - 1) return resolve(skip);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  btn.addEventListener("click", async () => {
    if (started) return;
    started = true;
    resumeAudio();
    stopIdle();
    // The button goes (its place stays empty) and the focus waits on the heading; then Skip
    // takes the heading's place, and the focus if it is still there.
    const heading = scene.querySelector(".plate.heading");
    heading.focus({ preventScroll: true });
    btn.hidden = true;
    showWhenReady([skipBtn], HOLD_MS.skip, () => {
      scene.classList.add("skippable");
      if (document.activeElement === heading || document.activeElement === document.body) skipBtn.focus({ preventScroll: true });
    });
    const skipped = await play(reduced ? reducedTimeline() : buildTimeline(foods.map((f) => f.b), FPS));
    // A timer, not an animation event: the hand-off must never hang.
    setTimeout(() => stage.isConnected && onChewDone(), skipped ? 300 : 0);
  });
}
