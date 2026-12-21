import { renderFoodArt } from "../art/foodShapes.js";
import { buddyImg } from "../art/buddyArt.js";
import { eaterStill } from "./mouthScreen.js";
import { GUT_BUDDIES } from "../data/gutBuddies.js";
import { getFoods } from "../data/foodStore.js";
import { CONFIG } from "../state/game.js";
import { ICON, label, turnPage } from "../ui/kit.js";

const STEP_COUNT = 4;

function sample(arr, n) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str || "";
  return div.innerHTML;
}

// The tutorial teaches by doing: step 1 makes the player perform the real core
// action (tap PICKS_PER_PAGE foods) before Next unlocks. Steps 2-4 are previews
// built from the same art the real screens use, so nothing looks new later.
export function renderOnboarding(container, { onFinish, onSkip }) {
  // Pull from the live catalog so the tutorial reflects the admin's actual foods.
  const demoFoods = sample(getFoods(), 4);
  const demoPicked = new Set();
  let step = 0;
  let factFoodId = demoFoods.length ? demoFoods[0].id : null;

  function stepTitle() {
    return [
      "1. Pick your food",
      "2. Every food has a secret",
      "3. Yum, into the tummy!",
      "4. Meet your Gut Buddy",
    ][step];
  }

  function nextLabel() {
    return step === STEP_COUNT - 1 ? "Let's play!" : "Next";
  }

  // How many picks step 1 asks for. Capped at the catalog size so a trimmed-down
  // admin catalog can't leave the player unable to satisfy the gate.
  const demoTarget = Math.min(CONFIG.PICKS_PER_PAGE, demoFoods.length);

  // Only step 1 gates progress — the player must actually make their picks.
  function nextDisabled() {
    return step === 0 && demoPicked.size < demoTarget;
  }

  function dotsHTML() {
    return Array.from({ length: STEP_COUNT }, (_, i) => `<i class="${i === step ? "now" : i < step ? "done" : ""}"></i>`).join("");
  }

  function bodyHTML() {
    if (step === 0) {
      return `
        <p class="lede">Tap <strong>${demoTarget} food${demoTarget === 1 ? "" : "s"}</strong> you'd like to eat.</p>
        <div class="food-grid onboard-grid" id="demo-grid" role="group" aria-label="Foods"></div>
        <p class="onboard-hint" id="demo-hint" role="status"></p>
      `;
    }
    if (step === 1) {
      return `
        <p class="lede">Tap a food to find out what it does. It works the same in the game.</p>
        <div class="food-grid onboard-grid" id="fact-grid" role="group" aria-label="Foods"></div>
        <div class="fact-strip" id="fact-bubble" role="status"></div>
      `;
    }
    if (step === 2) {
      return `
        <p class="lede">
          After ${CONFIG.PAGES} pages you'll have ${CONFIG.PAGES * CONFIG.PICKS_PER_PAGE} foods.
          Then it's time to eat!
        </p>
        <div class="onboard-eater">${eaterStill("K3")}</div>
      `;
    }
    return `
      <p class="lede">
        The food you pick decides which gut buddy you grow.
        Healthy picks grow the rarest ones!
      </p>
      <div class="onboard-buddies">
        ${[0, 4, 9]
          .map((i) => GUT_BUDDIES[i])
          .filter(Boolean)
          .map(
            (b) => `
              <div class="onboard-buddy">
                ${buddyImg(b, { size: 90 })}
                <div class="buddy-label">${escapeHTML(b.name)}</div>
              </div>`
          )
          .join("")}
      </div>
      <p class="onboard-hint">Can you collect all ${GUT_BUDDIES.length}?</p>
    `;
  }

  function bindBody() {
    if (step === 0) bindPickDemo();
    if (step === 1) bindFactDemo();
  }

  // A food sticker as a real button (standards/food-sticker.md), like the game's.
  function sticker(food, i, on) {
    const sq = document.createElement("button");
    sq.type = "button";
    sq.className = "food-square" + (on ? " selected" : "");
    sq.style.setProperty("--i", i);
    sq.dataset.foodId = food.id;
    sq.setAttribute("aria-label", food.name);
    sq.innerHTML = renderFoodArt(food);
    const img = sq.querySelector("img");
    if (img) img.setAttribute("alt", "");
    return sq;
  }

  let full = false; // a tap past the limit: say so instead of ignoring it
  function bindPickDemo() {
    const grid = container.querySelector("#demo-grid");
    const hint = container.querySelector("#demo-hint");

    demoFoods.forEach((food, i) => {
      const on = demoPicked.has(food.id);
      const sq = sticker(food, i, on);
      sq.setAttribute("aria-pressed", on ? "true" : "false");
      sq.addEventListener("click", (e) => {
        // Mirrors pickOnPage: tapping a picked food unpicks it, and you can't
        // exceed the per-page limit.
        full = false;
        if (demoPicked.has(food.id)) {
          demoPicked.delete(food.id);
        } else if (demoPicked.size < demoTarget) {
          demoPicked.add(food.id);
        } else full = true;
        refocus = e.detail === 0 ? food.id : null;
        draw(false);
      });
      grid.appendChild(sq);
    });

    const left = demoTarget - demoPicked.size;
    hint.textContent = full
      ? `That's ${demoTarget}! Tap one again to swap it.`
      : left > 0
        ? `${left} more to go. Tap a food again to change your mind.`
        : `Nice! That's how every page works.`;
  }

  function bindFactDemo() {
    const grid = container.querySelector("#fact-grid");
    const bubble = container.querySelector("#fact-bubble");

    function showFact() {
      const food = demoFoods.find((f) => f.id === factFoodId);
      if (!food) return;
      bubble.innerHTML = `${renderFoodArt(food, 48)}<p><strong>${escapeHTML(food.name)}</strong> ${escapeHTML(food.fact)}</p>`;
      const img = bubble.querySelector("img");
      if (img) img.setAttribute("alt", "");
    }

    demoFoods.forEach((food, i) => {
      const sq = sticker(food, i, false);
      const pick = () => {
        factFoodId = food.id;
        showFact();
      };
      sq.addEventListener("click", pick);
      sq.addEventListener("focus", pick);
      sq.addEventListener("mouseenter", pick);
      grid.appendChild(sq);
    });

    showFact();
  }

  let refocus = null; // after a keyboard tap or step change, focus goes back where it was
  function draw(turn = true) {
    if (turn) turnPage(container);
    container.innerHTML = `
      <div class="card onboarding">
        <div class="onboard-head">
          <h2 class="plate heading">${stepTitle()}</h2>
          <span class="step-dots" role="img" aria-label="Step ${step + 1} of ${STEP_COUNT}">${dotsHTML()}</span>
        </div>
        <div class="onboard-body">${bodyHTML()}</div>
        <div class="actions">
          ${step > 0 ? `<button class="btn secondary" id="back-btn">${label("back", "Back")}</button>` : ""}
          <button class="btn" id="next-btn" ${nextDisabled() ? "disabled" : ""}>${
            step === STEP_COUNT - 1 ? label("play", nextLabel()) : `<span>${nextLabel()}</span>${ICON.next}`
          }</button>
        </div>
        <button type="button" class="skip-link" id="skip-btn">${label("skip", "I know how to play")}</button>
      </div>
    `;

    bindBody();

    const next = container.querySelector("#next-btn");
    next.addEventListener("click", (e) => {
      if (nextDisabled()) return;
      refocus = e.detail === 0 ? "#next-btn" : null;
      if (step < STEP_COUNT - 1) {
        step += 1;
        draw();
      } else {
        onFinish();
      }
    });

    const backBtn = container.querySelector("#back-btn");
    if (backBtn) {
      backBtn.addEventListener("click", (e) => {
        refocus = e.detail === 0 ? "#back-btn" : null;
        step -= 1;
        draw();
      });
    }

    container.querySelector("#skip-btn").addEventListener("click", onSkip);

    if (refocus) {
      const el = refocus.startsWith("#") ? container.querySelector(refocus) || next : container.querySelector(`[data-food-id="${CSS.escape(refocus)}"]`);
      if (el) el.focus({ preventScroll: true });
      refocus = null;
    }
  }

  draw(false);
}
