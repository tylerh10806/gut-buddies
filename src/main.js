import { renderTitle } from "./screens/titleScreen.js";
import { renderPickScreen } from "./screens/pickScreen.js";
import { renderMouthScreen } from "./screens/mouthScreen.js";
import { renderRevealScreen } from "./screens/revealScreen.js";
import { renderCollectionScreen } from "./screens/collectionScreen.js";
import { renderOnboarding } from "./screens/onboardingScreen.js";
import { renderPickTray } from "./screens/pickTray.js";
import { renderNotEnoughFoods } from "./screens/notEnoughScreen.js";
import { resetPickScreen } from "./screens/pickScreen.js";
import { turnPage, watchPresses } from "./ui/kit.js";
import { getFoods } from "./data/foodStore.js";
import {
  createRound,
  pickOnPage,
  isPageComplete,
  isRoundComplete,
  ensurePageBuilt,
  allPicks,
  resolveBuddy,
  loadCollection,
  addToCollection,
  hasSeenOnboarding,
  markOnboardingSeen,
  CONFIG,
} from "./state/game.js";

const app = document.getElementById("app");

let round = null;
let pageIndex = 0;

// Wraps a pick page with the lunchbox (the round's progress) and the page's heading, and
// returns the content panel the page renders into. The eat and reveal screens have no
// lunchbox: the foods are on the table there (plan 4, "All three").
function renderRoundShell(picks) {
  app.innerHTML = `
    <div class="game-layout">
      <div class="tray-card">
        ${renderPickTray(picks, pageIndex)}
        <div class="hud"></div>
      </div>
      <div id="content-panel"></div>
    </div>
  `;
  return document.getElementById("content-panel");
}

// A fresh screen in #app, turning the old one away like a page (ui/kit.js).
function screen(name) {
  turnPage(app);
  document.documentElement.dataset.screen = name;
  return app;
}

function goTitle() {
  renderTitle(screen("title"), {
    onStart: startRound,
    onViewCollection: goCollection,
    onHowToPlay: () => goOnboarding(goTitle),
    hasCollection: loadCollection().length > 0,
  });
}

// First-time players get the tutorial before their first round; afterwards
// "Let's Play!" goes straight into the game.
function startRound() {
  if (!hasSeenOnboarding()) {
    goOnboarding(beginRound);
    return;
  }
  beginRound();
}

function goOnboarding(onDone) {
  screen("onboarding");
  renderOnboarding(app, {
    onFinish: () => {
      markOnboardingSeen();
      onDone();
    },
    onSkip: () => {
      markOnboardingSeen();
      onDone();
    },
  });
}

// A catalog the parent trimmed under 6 foods can't finish a round (game.js: 3 pages x 2
// picks, picked foods excluded later): say so kindly instead of a dead page.
function beginRound() {
  if (getFoods().length < CONFIG.PAGES * CONFIG.PICKS_PER_PAGE) {
    renderNotEnoughFoods(screen("title"), { count: getFoods().length, onBack: goTitle });
    return;
  }
  round = createRound();
  pageIndex = 0;
  resetPickScreen();
  screen("pick");
  goPick();
}

function goPick() {
  const panel = renderRoundShell(allPicks(round));
  renderPickScreen(panel, {
    round,
    pageIndex,
    onPick: (food) => {
      pickOnPage(round, pageIndex, food);
      goPick();
    },
    onNext: () => {
      if (!isPageComplete(round, pageIndex)) return;
      if (pageIndex < CONFIG.PAGES - 1) {
        pageIndex += 1;
        ensurePageBuilt(round, pageIndex);
        turnPage(app);
        goPick();
      } else if (isRoundComplete(round)) {
        goMouth();
      }
    },
  });
}

function goMouth() {
  renderMouthScreen(screen("mouth"), {
    round,
    onChewDone: goReveal,
  });
}

function goReveal() {
  const buddy = resolveBuddy(round);
  const isNew = !loadCollection().some((c) => c.id === buddy.id);
  const collection = addToCollection(buddy);
  renderRevealScreen(screen("reveal"), {
    buddy,
    collection,
    isNew,
    onPlayAgain: startRound,
    onViewCollection: goCollection,
  });
}

function goCollection() {
  renderCollectionScreen(screen("collection"), {
    collection: loadCollection(),
    onBack: goTitle,
    onPlay: startRound,
  });
}

watchPresses();
goTitle();
