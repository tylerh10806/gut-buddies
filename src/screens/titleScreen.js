import { GUT_BUDDIES } from "../data/gutBuddies.js";
import { buddyImg, buddyFootGap } from "../art/buddyArt.js";
import { label } from "../ui/kit.js";

// The title: the game's name on a brass plate over three buddies standing on a shelf, and
// big picture buttons. The grown-ups' food list link sits small at the bottom (the only
// screen it is on: plan 4, "admin link off kid screens").
const FRONT = ["grubb", "starbeam", "flare"]; // a friendly mix: green, gold, orange

export function renderTitle(container, { onStart, onViewCollection, onHowToPlay, hasCollection }) {
  const buddies = FRONT.map((id) => GUT_BUDDIES.find((b) => b.id === id)).filter(Boolean);
  container.innerHTML = `
    <div class="card title-screen">
      <h1 class="plate title-plate">Gut Buddies!</h1>
      <div class="title-buddies" aria-hidden="true">
        ${buddies
          .map((b, i) => buddyImg(b, { className: i === 1 ? "big" : "" }).replace("<img ", `<img style="--foot-gap:${buddyFootGap(b).toFixed(3)}" `))
          .join("")}
      </div>
      <p class="lede">Pick your food, feed your gut, and see who you meet inside!</p>
      <div class="actions">
        <button class="btn" id="start-btn">${label("play", "Let's play!")}</button>
        ${hasCollection ? `<button class="btn secondary" id="collection-btn">${label("shelf", "My buddies")}</button>` : ""}
        <button class="btn secondary" id="how-btn">${label("help", "How to play")}</button>
      </div>
      <a class="parent-link" href="admin.html">For grown-ups: edit the foods</a>
    </div>
  `;
  container.querySelector("#start-btn").addEventListener("click", onStart);
  container.querySelector("#how-btn").addEventListener("click", onHowToPlay);
  const collectionBtn = container.querySelector("#collection-btn");
  if (collectionBtn) collectionBtn.addEventListener("click", onViewCollection);
}
