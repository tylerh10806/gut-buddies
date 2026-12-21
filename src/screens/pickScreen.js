import { renderFoodArt } from "../art/foodShapes.js";
import { CONFIG } from "../state/game.js";
import { ICON, label, reducedMotion, ms, token } from "../ui/kit.js";

// A pick page (direction B, standards/food-sticker.md): foods are real buttons, loose
// stickers on a picnic cloth; the lunchbox (pickTray.js, in the round shell) is the
// progress; the fact strip under the cloth shows the food last tapped, focused or hovered,
// so phones and mice behave the same and nothing ever covers a food.

// Kept across re-renders (main.js re-renders the page on every pick).
let lastShown = null; // food id in the fact strip
let refocus = null; // food id to focus again after a keyboard pick
let flyFrom = null; // { id, rect } of a sticker just picked, so it can fly to its compartment

const escapeHTML = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function resetPickScreen() {
  lastShown = null;
  refocus = null;
  flyFrom = null;
}

export function renderPickScreen(container, { round, pageIndex, onPick, onNext }) {
  const page = round.pages[pageIndex];
  const picked = round.picks[pageIndex];
  const pickedIds = new Set(picked.map((f) => f.id));
  const need = CONFIG.PICKS_PER_PAGE;
  const complete = picked.length === need;
  const last = pageIndex === CONFIG.PAGES - 1;

  const dots = Array.from({ length: need }, (_, i) => `<i class="${i < picked.length ? "on" : ""}"></i>`).join("");
  container.innerHTML = `
    <div class="card pick-card">
      <div class="food-grid" id="food-grid" role="group" aria-label="Foods, page ${pageIndex + 1} of ${CONFIG.PAGES}"></div>
      <div class="pick-foot">
      <div class="fact-strip" role="status"></div>
      <div class="actions">
        <button class="btn" id="next-btn" ${complete ? "" : "disabled"}>
          ${last ? label("spoon", "Time to eat!") : `<span>Next</span>${ICON.next}`}
        </button>
      </div>
      </div>
    </div>
  `;
  // The plate and the check dots sit beside the lunchbox (the round shell's hud).
  const hud = document.querySelector(".tray-card .hud");
  if (hud) {
    hud.innerHTML = `
      <h2 class="plate heading">Pick ${need} foods</h2>
      <span class="pick-dots" role="img" aria-label="${picked.length} of ${need} picked">${dots}</span>`;
  }

  const grid = container.querySelector("#food-grid");
  const strip = container.querySelector(".fact-strip");
  const show = (food) => {
    lastShown = food ? food.id : null;
    strip.innerHTML = food
      ? `${renderFoodArt(food, 48)}<p><strong>${escapeHTML(food.name)}</strong> ${escapeHTML(food.fact || "")}</p>`
      : `<p class="fact-hint">Tap a food to find out what it does.</p>`;
    const img = strip.querySelector("img");
    if (img) img.setAttribute("alt", "");
  };
  show(page.find((f) => f.id === lastShown) || null);

  page.forEach((food, idx) => {
    const sq = document.createElement("button");
    sq.type = "button";
    const on = pickedIds.has(food.id);
    sq.className = "food-square" + (on ? " selected" : "");
    sq.style.setProperty("--i", idx);
    sq.setAttribute("aria-pressed", on ? "true" : "false");
    sq.setAttribute("aria-label", food.name);
    sq.dataset.foodId = food.id;
    sq.innerHTML = renderFoodArt(food);
    const art = sq.querySelector("img");
    if (art) art.setAttribute("alt", "");

    sq.addEventListener("click", (e) => {
      show(food);
      // A third pick on a full page: the current lunchbox row shakes once (never ignored silently).
      if (!on && picked.length >= need) return shakeRow();
      refocus = e.detail === 0 ? food.id : null; // keyboard (Enter/Space) keeps focus on the food
      if (!on) {
        const img = sq.querySelector(".food-art");
        flyFrom = { id: food.id, rect: (img || sq).getBoundingClientRect() };
      }
      onPick(food);
    });
    sq.addEventListener("focus", () => show(food));
    sq.addEventListener("mouseenter", () => show(food));
    grid.appendChild(sq);
  });

  if (refocus) {
    const el = grid.querySelector(`[data-food-id="${CSS.escape(refocus)}"]`);
    if (el) el.focus({ preventScroll: true });
    refocus = null;
  }

  container.querySelector("#next-btn").addEventListener("click", () => {
    lastShown = null;
    onNext();
  });

  if (flyFrom) {
    const f = flyFrom;
    flyFrom = null;
    if (pickedIds.has(f.id)) flyToBox(f, picked.findIndex((x) => x.id === f.id), pageIndex);
  }
}

// The picked sticker lifts (1.08) and flies into its compartment (--dur-move, --ease-inout),
// then lands there with --spring-wobble (food-sticker.md, motion.md rule 2).
function flyToBox(from, k, pageIndex) {
  const slot = document.querySelectorAll(".lunchbox .tray-slot")[pageIndex * CONFIG.PICKS_PER_PAGE + k];
  const target = slot && slot.querySelector(".food-art");
  if (!target) return;
  if (reducedMotion()) return;
  const b = target.getBoundingClientRect();
  const a = from.rect;
  const ghost = target.cloneNode(true);
  ghost.classList.add("fly-ghost");
  Object.assign(ghost.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  document.body.appendChild(ghost);
  target.style.opacity = "0";
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const anim = ghost.animate(
    [
      { transform: "none" },
      { transform: "translateY(-6px) scale(1.08)", offset: 0.2 },
      { transform: `translate(${dx}px, ${dy}px) scale(${b.width / a.width})` },
    ],
    { duration: ms("--dur-move"), easing: token("--ease-inout"), fill: "forwards" }
  );
  const done = () => {
    ghost.remove();
    target.style.opacity = "";
    target.animate([{ transform: "scale(0.7) rotate(-8deg)" }, { transform: "none" }], {
      duration: ms("--spring-wobble-dur"),
      easing: token("--spring-wobble"),
    });
  };
  anim.onfinish = done;
  anim.oncancel = done;
}

function shakeRow() {
  const row = document.querySelector(".lunchbox .box-row.now");
  if (!row || reducedMotion()) {
    if (row) row.animate([{ opacity: 1 }, { opacity: 0.5 }, { opacity: 1 }], { duration: ms("--dur-move") });
    return;
  }
  row.animate(
    [{ transform: "none" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(-4px)" }, { transform: "none" }],
    { duration: ms("--dur-move"), easing: token("--ease-inout") }
  );
}
