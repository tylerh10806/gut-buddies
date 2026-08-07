import { buddySVG } from "../art/buddyShapes.js";
import { playChime } from "../audio/sounds.js";

export function renderRevealScreen(container, { buddy, onPlayAgain, onViewCollection }) {
  container.innerHTML = `
    <div class="card reveal-screen">
      <h2>You made...</h2>
      <div class="buddy-stage">${buddySVG(buddy)}</div>
      <div class="buddy-name">${buddy.name}</div>
      <div class="buddy-tier-label">Gut Buddy #${buddy.tier} of 10</div>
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
