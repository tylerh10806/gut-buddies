import { getFoods } from "../data/foodStore.js";
import { buddyForScore, GUT_BUDDIES } from "../data/gutBuddies.js";

const PAGES = 3;
const SQUARES_PER_PAGE = 20;
const PICKS_PER_PAGE = 2;
const COLLECTION_KEY = "gutBuddies.collection";
// Onboarding and the collection live in localStorage, so a returning player keeps both. Before
// the collection moved there it was in sessionStorage; loadCollection carries that over once.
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

// Saved data now outlives a tab, so read it with care: anything that is not a list is dropped,
// and so is any entry that is not a known buddy. A good entry with missing fields is mended.
function clean(raw) {
  let list;
  try {
    list = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const e of list) {
    const buddy = e && typeof e === "object" ? GUT_BUDDIES.find((b) => b.id === e.id) : null;
    if (!buddy) continue;
    out.push({ id: buddy.id, tier: buddy.tier, earnedAt: Number.isFinite(e.earnedAt) ? e.earnedAt : 0 });
  }
  return out;
}

// base plus whatever in extra is not already in it (matched one for one by buddy and time).
function merge(base, extra) {
  const out = [...base];
  const free = [...base];
  for (const e of extra) {
    const i = free.findIndex((x) => x.id === e.id && x.earnedAt === e.earnedAt);
    if (i === -1) out.push(e);
    else free.splice(i, 1);
  }
  return out;
}

// store is a function because a browser that blocks site data throws on the word localStorage
// itself, so even naming it has to happen inside the try.
function readKept(store) {
  try {
    return clean(store().getItem(COLLECTION_KEY));
  } catch {
    return [];
  }
}

// Every call reads storage again, so a buddy another tab saved is never written over.
export function loadCollection() {
  const old = readKept(() => sessionStorage);
  let list = merge(readKept(() => localStorage), old);
  if (pageOnly) list = merge(list, pageOnly); // before any save, which replaces pageOnly
  if (old.length) {
    // From before the move: carry it over once. It stays in sessionStorage until the new copy is written.
    if (save(list)) {
      try {
        sessionStorage.removeItem(COLLECTION_KEY);
      } catch {
        // nothing to do: merge keeps it from being counted twice
      }
    }
  }
  return list;
}

// true when it was stored. On false the caller keeps the list for this page.
function save(list) {
  try {
    localStorage.setItem(COLLECTION_KEY, JSON.stringify(list));
    pageOnly = null;
    return true;
  } catch {
    pageOnly = list; // storage blocked or full: keep it for this page. The list holds what was saved before.
    return false;
  }
}

export function addToCollection(buddy) {
  const collection = loadCollection();
  collection.push({ id: buddy.id, tier: buddy.tier, earnedAt: Date.now() });
  save(collection);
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
