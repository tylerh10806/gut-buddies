import { renderFoodArt } from "../art/foodShapes.js";
import { CONFIG } from "../state/game.js";

export function renderPickScreen(container, { round, pageIndex, onPick, onNext }) {
  const page = round.pages[pageIndex];
  const picked = round.picks[pageIndex];
  const pickedIds = new Set(picked.map((f) => f.id));
  const complete = picked.length === CONFIG.PICKS_PER_PAGE;

  const dots = round.pages
    .map((_, i) => {
      const done = round.picks[i] && round.picks[i].length === CONFIG.PICKS_PER_PAGE;
      const active = i === pageIndex;
      return `<span class="${active ? "active" : ""} ${done ? "done" : ""}"></span>`;
    })
    .join("");

  container.innerHTML = `
    <div class="card">
      <div class="hud">
        <h2>Page ${pageIndex + 1} of ${CONFIG.PAGES}</h2>
        <div class="page-dots">${dots}</div>
      </div>
      <div class="pick-status">Choose ${CONFIG.PICKS_PER_PAGE} foods (${picked.length}/${CONFIG.PICKS_PER_PAGE} picked)</div>
      <div class="food-grid" id="food-grid"></div>
      <div class="actions">
        <button class="btn" id="next-btn" ${complete ? "" : "disabled"}>
          ${pageIndex < CONFIG.PAGES - 1 ? "Next Page" : "Feed the Mouth!"}
        </button>
      </div>
    </div>
  `;

  const grid = container.querySelector("#food-grid");
  page.forEach((food, idx) => {
    const sq = document.createElement("div");
    sq.className = "food-square" + (pickedIds.has(food.id) ? " selected" : "");
    sq.innerHTML = renderFoodArt(food);
    sq.dataset.foodId = food.id;

    sq.addEventListener("click", () => onPick(food));

    sq.addEventListener("mouseenter", (e) => showTooltip(e, food));
    sq.addEventListener("mousemove", (e) => moveTooltip(e));
    sq.addEventListener("mouseleave", hideTooltip);

    grid.appendChild(sq);
  });

  container.querySelector("#next-btn").addEventListener("click", () => {
    hideTooltip();
    onNext();
  });
}

function showTooltip(e, food) {
  const tip = document.getElementById("tooltip");
  tip.innerHTML = `<strong>${food.name}</strong><br>${food.fact}`;
  tip.hidden = false;
  moveTooltip(e);
}

function moveTooltip(e) {
  const tip = document.getElementById("tooltip");
  if (tip.hidden) return;
  const x = Math.min(e.clientX + 16, window.innerWidth - 240);
  const y = Math.min(e.clientY + 16, window.innerHeight - 80);
  tip.style.left = `${x}px`;
  tip.style.top = `${y}px`;
}

function hideTooltip() {
  const tip = document.getElementById("tooltip");
  tip.hidden = true;
}
