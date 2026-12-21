import { label } from "../ui/kit.js";

// The admin catalog has fewer foods than one round needs (3 pages x 2 picks; game.js), so a
// round could never finish. A kind dead end with a way back, never an empty or stuck page.
export function renderNotEnoughFoods(container, { count, onBack }) {
  container.innerHTML = `
    <div class="card note-screen">
      <h2 class="plate heading">We need more food!</h2>
      <p class="note-text">${count === 0 ? "There are no foods" : `There ${count === 1 ? "is" : "are"} only ${count} food${count === 1 ? "" : "s"}`} to pick from. Ask a grown-up to add some more.</p>
      <div class="actions">
        <button class="btn" id="back-btn">${label("home", "Back")}</button>
      </div>
    </div>
  `;
  container.querySelector("#back-btn").addEventListener("click", onBack);
}
