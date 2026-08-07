import { GUT_BUDDIES } from "../data/gutBuddies.js";
import { buddySVG } from "../art/buddyShapes.js";

export function renderCollectionScreen(container, { collection, onBack, onPlay }) {
  const counts = {};
  collection.forEach((c) => (counts[c.id] = (counts[c.id] || 0) + 1));

  const slots = GUT_BUDDIES.map((buddy) => {
    const count = counts[buddy.id] || 0;
    const filled = count > 0;
    return `
      <div class="collection-slot ${filled ? "filled" : ""}">
        ${filled ? buddySVG(buddy, 70) : `<div style="font-size:2rem;opacity:0.3;">?</div>`}
        <div class="buddy-label">${filled ? buddy.name : "???"}</div>
        ${filled ? `<div class="count">x${count}</div>` : ""}
      </div>
    `;
  }).join("");

  container.innerHTML = `
    <div class="card">
      <h2>My Gut Buddies</h2>
      <p>You've collected ${Object.keys(counts).length} of ${GUT_BUDDIES.length} gut buddies!</p>
      <div class="collection-grid">${slots}</div>
      <div class="actions">
        <button class="btn" id="play-btn">Play Again</button>
        <button class="btn secondary" id="back-btn">Back to Title</button>
      </div>
    </div>
  `;
  container.querySelector("#play-btn").addEventListener("click", onPlay);
  container.querySelector("#back-btn").addEventListener("click", onBack);
}
