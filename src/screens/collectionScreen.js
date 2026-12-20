import { GUT_BUDDIES } from "../data/gutBuddies.js";
import { renderBuddyShelves } from "./buddyShelves.js";

export function renderCollectionScreen(container, { collection, onBack, onPlay }) {
  const counts = {};
  collection.forEach((c) => (counts[c.id] = (counts[c.id] || 0) + 1));
  const owned = Object.keys(counts).length;
  const total = GUT_BUDDIES.length;

  container.innerHTML = `
    <div class="card shelf-wall collection-screen">
      <h2>My Gut Buddies</h2>
      <p class="shelf-subtitle">${owned === total ? `All ${total} collected!` : `${owned} of ${total} collected`}</p>
      ${renderBuddyShelves({ counts })}
      <div class="actions">
        <button class="btn" id="play-btn">Play Again</button>
        <button class="btn secondary" id="back-btn">Back to Title</button>
      </div>
    </div>
  `;
  container.querySelector("#play-btn").addEventListener("click", onPlay);
  container.querySelector("#back-btn").addEventListener("click", onBack);
}
