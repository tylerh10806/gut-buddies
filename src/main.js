import { renderTitle } from "./screens/titleScreen.js";
import { renderPickScreen } from "./screens/pickScreen.js";
import { renderMouthScreen } from "./screens/mouthScreen.js";
import { renderRevealScreen } from "./screens/revealScreen.js";
import { renderCollectionScreen } from "./screens/collectionScreen.js";
import { renderOnboarding } from "./screens/onboardingScreen.js";
import { renderPickTray } from "./screens/pickTray.js";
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

// Wraps a round screen with the permanent picks tray on the left and
// returns the content panel the screen should render into.
function renderRoundShell(picks) {
  app.innerHTML = `
    <div class="game-layout">
      <div class="card tray-card">
        <h3>Your Picks</h3>
        ${renderPickTray(picks)}
      </div>
      <div id="content-panel"></div>
    </div>
  `;
  return document.getElementById("content-panel");
}

function goTitle() {
  renderTitle(app, {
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

function beginRound() {
  round = createRound();
  pageIndex = 0;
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
        goPick();
      } else if (isRoundComplete(round)) {
        goMouth();
      }
    },
  });
}

function goMouth() {
  const panel = renderRoundShell(allPicks(round));
  renderMouthScreen(panel, {
    round,
    onChewDone: goReveal,
  });
}

function goReveal() {
  const buddy = resolveBuddy(round);
  const isNew = !loadCollection().some((c) => c.id === buddy.id);
  const collection = addToCollection(buddy);
  const panel = renderRoundShell(allPicks(round));
  renderRevealScreen(panel, {
    buddy,
    collection,
    isNew,
    onPlayAgain: startRound,
    onViewCollection: goCollection,
  });
}

function goCollection() {
  renderCollectionScreen(app, {
    collection: loadCollection(),
    onBack: goTitle,
    onPlay: startRound,
  });
}

goTitle();
