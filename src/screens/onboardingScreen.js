import { renderFoodArt } from "../art/foodShapes.js";
import { buddyImg } from "../art/buddyArt.js";
import { eaterStill } from "./mouthScreen.js";
import { GUT_BUDDIES } from "../data/gutBuddies.js";
import { getFoods } from "../data/foodStore.js";
import { CONFIG } from "../state/game.js";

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
    return step === STEP_COUNT - 1 ? "Let's Play!" : "Next";
  }

  // How many picks step 1 asks for. Capped at the catalog size so a trimmed-down
  // admin catalog can't leave the player unable to satisfy the gate.
  const demoTarget = Math.min(CONFIG.PICKS_PER_PAGE, demoFoods.length);

  // Only step 1 gates progress — the player must actually make their picks.
  function nextDisabled() {
    return step === 0 && demoPicked.size < demoTarget;
  }

  function dotsHTML() {
    return Array.from({ length: STEP_COUNT }, (_, i) => {
      const cls = [i === step ? "active" : "", i < step ? "done" : ""].join(" ").trim();
      return `<span class="${cls}"></span>`;
    }).join("");
  }

  function bodyHTML() {
    if (step === 0) {
      return `
        <p class="onboard-lead">Tap <strong>${demoTarget} food${demoTarget === 1 ? "" : "s"}</strong> you'd like to eat.</p>
        <div class="food-grid onboard-grid" id="demo-grid"></div>
        <p class="onboard-hint" id="demo-hint"></p>
      `;
    }
    if (step === 1) {
      return `
        <p class="onboard-lead">Tap a food to learn about it. In the game, hover over any food to see its fact.</p>
        <div class="food-grid onboard-grid" id="fact-grid"></div>
        <div class="onboard-fact" id="fact-bubble"></div>
      `;
    }
    if (step === 2) {
      return `
        <p class="onboard-lead">
          After ${CONFIG.PAGES} pages you'll have ${CONFIG.PAGES * CONFIG.PICKS_PER_PAGE} foods.
          Then it's time to eat!
        </p>
        <div class="onboard-eater">${eaterStill("K3")}</div>
      `;
    }
    return `
      <p class="onboard-lead">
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

  function bindPickDemo() {
    const grid = container.querySelector("#demo-grid");
    const hint = container.querySelector("#demo-hint");

    demoFoods.forEach((food) => {
      const sq = document.createElement("div");
      sq.className = "food-square" + (demoPicked.has(food.id) ? " selected" : "");
      sq.innerHTML = renderFoodArt(food);
      sq.addEventListener("click", () => {
        // Mirrors pickOnPage: tapping a picked food unpicks it, and you can't
        // exceed the per-page limit.
        if (demoPicked.has(food.id)) {
          demoPicked.delete(food.id);
        } else if (demoPicked.size < demoTarget) {
          demoPicked.add(food.id);
        }
        draw();
      });
      grid.appendChild(sq);
    });

    const left = demoTarget - demoPicked.size;
    hint.textContent =
      left > 0
        ? `${left} more to go — tap a food again to change your mind.`
        : `Nice! That's how every page works.`;
  }

  function bindFactDemo() {
    const grid = container.querySelector("#fact-grid");
    const bubble = container.querySelector("#fact-bubble");

    function showFact() {
      const food = demoFoods.find((f) => f.id === factFoodId);
      if (!food) return;
      // Single wrapper element: .onboard-fact is a flex container, and loose
      // child nodes would each become their own flex item (name in one column,
      // fact in another) instead of flowing as one block of text.
      bubble.innerHTML = `<span class="onboard-fact-text"><strong>${escapeHTML(
        food.name
      )}</strong>${escapeHTML(food.fact)}</span>`;
      grid.querySelectorAll(".food-square").forEach((el) => {
        el.classList.toggle("selected", el.dataset.foodId === factFoodId);
      });
    }

    demoFoods.forEach((food) => {
      const sq = document.createElement("div");
      sq.className = "food-square";
      sq.dataset.foodId = food.id;
      sq.innerHTML = renderFoodArt(food);
      sq.addEventListener("click", () => {
        factFoodId = food.id;
        showFact();
      });
      grid.appendChild(sq);
    });

    showFact();
  }

  function draw() {
    container.innerHTML = `
      <div class="card onboarding">
        <div class="onboard-head">
          <h2>${stepTitle()}</h2>
          <div class="page-dots">${dotsHTML()}</div>
        </div>
        <div class="onboard-body">${bodyHTML()}</div>
        <div class="actions">
          ${step > 0 ? `<button class="btn secondary" id="back-btn">Back</button>` : ""}
          <button class="btn" id="next-btn" ${nextDisabled() ? "disabled" : ""}>${nextLabel()}</button>
        </div>
        <button class="onboard-skip" id="skip-btn">Skip — I know how to play</button>
      </div>
    `;

    bindBody();

    container.querySelector("#next-btn").addEventListener("click", () => {
      if (nextDisabled()) return;
      if (step < STEP_COUNT - 1) {
        step += 1;
        draw();
      } else {
        onFinish();
      }
    });

    const backBtn = container.querySelector("#back-btn");
    if (backBtn) {
      backBtn.addEventListener("click", () => {
        step -= 1;
        draw();
      });
    }

    container.querySelector("#skip-btn").addEventListener("click", onSkip);
  }

  draw();
}
