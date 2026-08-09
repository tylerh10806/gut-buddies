import { renderFoodArt } from "../art/foodShapes.js";
import { allPicks } from "../state/game.js";
import { playChewSequence } from "../audio/sounds.js";

function tooth(x, y, flip) {
  const h = 16;
  const y2 = flip ? y - h : y + h;
  return `<path d="M${x - 11} ${y} Q${x - 11} ${y2} ${x} ${y2} Q${x + 11} ${y2} ${x + 11} ${y} Z" fill="#fff" stroke="#e4e4f0" stroke-width="2"/>`;
}

export function mouthSVG() {
  const topTeeth = [70, 100, 130, 160, 190].map((x) => tooth(x, 168, true)).join("");
  const bottomTeeth = [70, 100, 130, 160, 190].map((x) => tooth(x, 188, false)).join("");
  return `
  <svg class="mouth-svg" viewBox="0 0 260 260" xmlns="http://www.w3.org/2000/svg">
    <circle cx="130" cy="140" r="118" fill="#a48ce0" stroke="#6f4fc4" stroke-width="5"/>
    <circle cx="55" cy="168" r="20" fill="#ff9fc2" opacity="0.55"/>
    <circle cx="205" cy="168" r="20" fill="#ff9fc2" opacity="0.55"/>

    <g class="eye">
      <ellipse cx="82" cy="82" rx="24" ry="28" fill="#fff" stroke="#6f4fc4" stroke-width="3"/>
      <circle cx="88" cy="88" r="11" fill="#2c2c3a"/>
      <circle cx="93" cy="82" r="4" fill="#fff"/>
    </g>
    <g class="eye">
      <ellipse cx="178" cy="82" rx="24" ry="28" fill="#fff" stroke="#6f4fc4" stroke-width="3"/>
      <circle cx="184" cy="88" r="11" fill="#2c2c3a"/>
      <circle cx="189" cy="82" r="4" fill="#fff"/>
    </g>

    <ellipse cx="130" cy="185" rx="88" ry="58" fill="#5b3f96"/>

    <g class="jaw-top">
      <path d="M46 172 Q130 128 214 172 Q130 190 46 172Z" fill="#ffc0dd" stroke="#e588b8" stroke-width="3"/>
      ${topTeeth}
    </g>
    <g class="jaw-bottom">
      <ellipse cx="130" cy="205" rx="42" ry="18" fill="#ff6f91" stroke="#e14d72" stroke-width="2"/>
      <path d="M46 198 Q130 245 214 198 Q130 222 46 198Z" fill="#ffc0dd" stroke="#e588b8" stroke-width="3"/>
      ${bottomTeeth}
    </g>
  </svg>`;
}

export function renderMouthScreen(container, { round, onChewDone }) {
  const picks = allPicks(round);
  container.innerHTML = `
    <div class="card mouth-scene" id="mouth-scene">
      <h2>Time to eat!</h2>
      <p>Here's what your gut buddy is about to try...</p>
      <div class="mouth-wrap">
        ${mouthSVG()}
        <div class="picked-foods-in-mouth">
          ${picks.map((f) => renderFoodArt(f, 30)).join("")}
        </div>
      </div>
      <div class="actions">
        <button class="btn" id="chew-btn">CHOMP CHOMP!</button>
      </div>
    </div>
  `;

  container.querySelector("#chew-btn").addEventListener("click", (e) => {
    e.target.disabled = true;
    const scene = container.querySelector("#mouth-scene");
    scene.classList.add("chewing");
    playChewSequence(6, onChewDone);
  });
}
