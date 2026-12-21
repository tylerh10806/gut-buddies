import { getFoods } from "../data/foodStore.js";
import { buddyForScore } from "../data/gutBuddies.js";

const PAGES = 3;
const SQUARES_PER_PAGE = 20;
const PICKS_PER_PAGE = 2;
const COLLECTION_KEY = "gutBuddies.collection";
// Onboarding lives in localStorage (not sessionStorage like the collection) so a
// returning player doesn't sit through the tutorial every visit.
const ONBOARDED_KEY = "gutBuddies.onboarded";

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Build one page of up to 20 squares, excluding any food ids already picked
// earlier in the round so a picked food never reappears as an option. If the
// admin catalog has fewer than 20 foods left, the page just shows fewer
// squares rather than repeating a food twice on the same page.
function buildPage(excludeIds) {
  const pool = getFoods().filter((f) => !excludeIds.includes(f.id));
  const shuffled = shuffle(pool);
  return shuffled.slice(0, SQUARES_PER_PAGE);
}

export function createRound() {
  const round = {
    pages: [],
    pageIndex: 0,
    picks: [[], [], []], // food objects picked per page
  };
  ensurePageBuilt(round, 0);
  return round;
}

// Builds round.pages[idx] on first visit, excluding every food already
// picked on earlier pages. Safe to call repeatedly (no-op once built).
export function ensurePageBuilt(round, idx) {
  if (round.pages[idx]) return round.pages[idx];
  const excludeIds = round.picks.flat().map((f) => f.id);
  round.pages[idx] = buildPage(excludeIds);
  return round.pages[idx];
}

export function pickOnPage(round, pageIdx, food) {
  const current = round.picks[pageIdx];
  const already = current.findIndex((f) => f.id === food.id);
  if (already !== -1) {
    current.splice(already, 1);
    return round;
  }
  if (current.length >= PICKS_PER_PAGE) return round;
  current.push(food);
  return round;
}

export function isPageComplete(round, pageIdx) {
  return round.picks[pageIdx].length === PICKS_PER_PAGE;
}

export function isRoundComplete(round) {
  return round.picks.every((p) => p.length === PICKS_PER_PAGE);
}

export function allPicks(round) {
  return round.picks.flat();
}

export function scoreRound(round) {
  return allPicks(round).reduce((sum, f) => sum + f.value, 0);
}

export function resolveBuddy(round) {
  return buddyForScore(scoreRound(round));
}

// Set only when the browser refused to store the collection: then it lasts for this page only.
let pageOnly = null;

export function loadCollection() {
  if (pageOnly) return pageOnly;
  try {
    const raw = sessionStorage.getItem(COLLECTION_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addToCollection(buddy) {
  const collection = loadCollection();
  collection.push({ id: buddy.id, tier: buddy.tier, earnedAt: Date.now() });
  try {
    sessionStorage.setItem(COLLECTION_KEY, JSON.stringify(collection));
  } catch {
    pageOnly = collection; // storage blocked or full: keep it for this page, as the onboarding flag does
  }
  return collection;
}

export function hasSeenOnboarding() {
  try {
    return localStorage.getItem(ONBOARDED_KEY) === "1";
  } catch {
    return false;
  }
}

export function markOnboardingSeen() {
  try {
    localStorage.setItem(ONBOARDED_KEY, "1");
  } catch {
    // private-mode / storage-disabled: tutorial just shows again next visit
  }
}

export const CONFIG = { PAGES, SQUARES_PER_PAGE, PICKS_PER_PAGE };
