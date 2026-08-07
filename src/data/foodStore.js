import { FOODS as DEFAULT_FOODS } from "./foods.js";

const STORAGE_KEY = "gutBuddies.foods";
const MIN_RECOMMENDED = 20;

function clone(foods) {
  return JSON.parse(JSON.stringify(foods));
}

// Returns the current working catalog: whatever's saved in localStorage
// (i.e. once the admin page has made any edit), or the built-in defaults.
export function getFoods() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // fall through to defaults
  }
  return clone(DEFAULT_FOODS);
}

function saveFoods(foods) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(foods));
}

export function addFood(food) {
  const foods = getFoods();
  foods.push(food);
  saveFoods(foods);
  return foods;
}

export function updateFood(id, updates) {
  const foods = getFoods();
  const idx = foods.findIndex((f) => f.id === id);
  if (idx === -1) return foods;
  foods[idx] = { ...foods[idx], ...updates };
  saveFoods(foods);
  return foods;
}

export function deleteFood(id) {
  const foods = getFoods().filter((f) => f.id !== id);
  saveFoods(foods);
  return foods;
}

export function resetToDefaults() {
  localStorage.removeItem(STORAGE_KEY);
  return getFoods();
}

export function isCustomized() {
  return localStorage.getItem(STORAGE_KEY) !== null;
}

export function generateFoodId(name) {
  const base = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "food";
  const foods = getFoods();
  const existingIds = new Set(foods.map((f) => f.id));
  if (!existingIds.has(base)) return base;
  let n = 2;
  while (existingIds.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

export const MIN_RECOMMENDED_FOODS = MIN_RECOMMENDED;
