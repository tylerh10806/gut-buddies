import { GUT_BUDDIES } from "../data/gutBuddies.js";
import { renderBuddyShelves } from "./buddyShelves.js";
import { playChime } from "../audio/sounds.js";

// The end of a round: the buddy you made takes its place on the collection
// shelves. A first-time buddy replaces its silhouette; one you already had
// just hops.
export function renderRevealScreen(container, { buddy, collection, isNew, onPlayAgain, onViewCollection }) {
  const counts = {};
  collection.forEach((c) => (counts[c.id] = (counts[c.id] || 0) + 1));

  container.innerHTML = `
    <div class="card shelf-wall reveal-screen">
      <h2>You made...</h2>
      <div class="buddy-name">${buddy.name}</div>
      <div class="buddy-tier-label">
        ${isNew ? `<span class="new-badge">NEW!</span>` : ""}
        Gut Buddy #${buddy.tier} of ${GUT_BUDDIES.length}
      </div>
      ${renderBuddyShelves({ counts, highlightId: buddy.id, revealNew: isNew })}
      <div class="actions">
        <button class="btn" id="again-btn">Play Again</button>
        <button class="btn secondary" id="view-btn">My Gut Buddies</button>
      </div>
      <a class="admin-link" href="admin.html">Parent Admin: Edit Foods</a>
    </div>
  `;
  playChime();
  container.querySelector("#again-btn").addEventListener("click", onPlayAgain);
  container.querySelector("#view-btn").addEventListener("click", onViewCollection);
}
