import { renderFoodArt } from "../art/foodShapes.js";

// Renders 6 slots (fixed size) showing the foods picked so far, in pick order.
export function renderPickTray(picks, totalSlots = 6) {
  const slots = [];
  for (let i = 0; i < totalSlots; i++) {
    const food = picks[i];
    if (food) {
      slots.push(`<div class="tray-slot filled">${renderFoodArt(food, 80)}</div>`);
    } else {
      slots.push(`<div class="tray-slot"></div>`);
    }
  }
  return `<div class="pick-tray">${slots.join("")}</div>`;
}
