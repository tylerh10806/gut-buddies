import { renderFoodArt } from "../art/foodShapes.js";
import { CONFIG } from "../state/game.js";

// The lunchbox (standards/food-sticker.md rule 4): 3 rows x 2 compartments, one row per
// page, the current row marked. It is the round's progress; picks land in pick order.
export function renderPickTray(picks, pageIndex = 0) {
  const per = CONFIG.PICKS_PER_PAGE;
  const rows = [];
  for (let p = 0; p < CONFIG.PAGES; p++) {
    const slots = [];
    for (let k = 0; k < per; k++) {
      const food = picks[p * per + k];
      slots.push(food ? `<div class="tray-slot filled">${renderFoodArt(food, 80)}</div>` : `<div class="tray-slot"></div>`);
    }
    rows.push(`<div class="box-row${p === pageIndex ? " now" : ""}">${slots.join("")}</div>`);
  }
  const packed = picks.length;
  return `<div class="pick-tray lunchbox" role="img" aria-label="Lunchbox: ${packed} of ${CONFIG.PAGES * per} packed">${rows.join("")}</div>`;
}
