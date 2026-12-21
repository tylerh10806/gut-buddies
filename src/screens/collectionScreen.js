import { GUT_BUDDIES } from "../data/gutBuddies.js";
import { renderBuddyShelves } from "./buddyShelves.js";
import { label } from "../ui/kit.js";

export function renderCollectionScreen(container, { collection, onBack, onPlay }) {
  const counts = {};
  collection.forEach((c) => (counts[c.id] = (counts[c.id] || 0) + 1));
  const owned = Object.keys(counts).length;
  const total = GUT_BUDDIES.length;
  const all = owned === total;

  container.innerHTML = `
    <div class="card collection-screen">
      <h2 class="plate heading">My Gut Buddies</h2>
      <p class="collection-count${all ? " all" : ""}">${all ? `All ${total} collected!` : `${owned} of ${total} collected`}</p>
      ${renderBuddyShelves({ counts })}
      <div class="actions">
        <button class="btn" id="play-btn">${label("again", "Play again")}</button>
        <button class="btn secondary" id="back-btn">${label("home", "Home")}</button>
      </div>
    </div>
  `;
  container.querySelector("#play-btn").addEventListener("click", onPlay);
  container.querySelector("#back-btn").addEventListener("click", onBack);
}
