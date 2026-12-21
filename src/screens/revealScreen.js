import { GUT_BUDDIES } from "../data/gutBuddies.js";
import { renderBuddyShelves } from "./buddyShelves.js";
import { buddySrc, buddyFootGap } from "../art/buddyArt.js";
import { playChime } from "../audio/sounds.js";
import { label, ms, leftover, showWhenReady, HOLD_MS, MAX_WAIT_MS } from "../ui/kit.js";

// The end of a round (reveal v3, approved by Tyler): the page turns onto a dimmed stage, a
// spotlight comes on over the empty plinth, the buddy's grey silhouette peeks up from the
// bottom edge and ducks, then jumps up onto the plinth and, in the light, becomes the colour
// buddy with a gold flare and the chime. Then its name, the lights, and the shelves with it
// in its place. A repeat buddy skips the peek. A tap anywhere skips to the end, unless it
// is the rest of a run of taps from the eating (ui/kit.js). The buttons come last. The timing is
// in CSS (main.css, "Reveal"); this file places the light and the jump from the final layout.
export function renderRevealScreen(container, { buddy, collection, isNew, onPlayAgain, onViewCollection }) {
  const counts = {};
  collection.forEach((c) => (counts[c.id] = (counts[c.id] || 0) + 1));
  const owned = GUT_BUDDIES.filter((b) => counts[b.id]).length;

  container.innerHTML = `
    <div class="card reveal-screen${isNew ? "" : " repeat"}" style="--foot-gap:${buddyFootGap(buddy).toFixed(3)}">
      <div class="reveal-dim" aria-hidden="true"></div><div class="reveal-hole" aria-hidden="true"></div>
      <div class="reveal-beam" aria-hidden="true"></div><div class="reveal-pool" aria-hidden="true"></div>
      <div class="reveal-main">
        <h2 class="plate heading">You made...</h2>
        <div class="reveal-stage">
          <span class="reveal-flare" aria-hidden="true"></span>
          <div class="reveal-hop"><div class="reveal-peek"><div class="reveal-squash">
            <img class="reveal-sil" src="${buddySrc(buddy, { locked: true })}" alt="" draggable="false">
            <img class="reveal-buddy" src="${buddySrc(buddy)}" alt="${buddy.name}" draggable="false">
          </div></div>${isNew ? `<span class="new-tag">NEW!</span>` : ""}</div>
          <div class="reveal-plinth"><span class="plate name">${buddy.name}</span></div>
        </div>
      </div>
      <div class="reveal-side">
        <p class="reveal-sub">${owned === GUT_BUDDIES.length ? `You have all ${owned} buddies!` : `You have ${owned} of ${GUT_BUDDIES.length} buddies`}${counts[buddy.id] > 1 ? `<span class="sub-count"> (${counts[buddy.id]} of this one)</span>` : ""}</p>
        ${renderBuddyShelves({ counts, highlightId: buddy.id })}
        <div class="actions">
          <button class="btn keep-place" id="again-btn" hidden>${label("again", "Play again")}</button>
          <button class="btn secondary keep-place" id="view-btn" hidden>${label("shelf", "My buddies")}</button>
        </div>
      </div>
    </div>
  `;
  const scr = container.querySelector(".reveal-screen");
  const hop = scr.querySelector(".reveal-hop");
  const peek = scr.querySelector(".reveal-peek");
  const sil = scr.querySelector(".reveal-sil");
  const again = scr.querySelector("#again-btn");
  again.addEventListener("click", onPlayAgain);
  scr.querySelector("#view-btn").addEventListener("click", onViewCollection);

  // The light at the plinth's top centre, and the jump from just under the viewport's bottom
  // edge (plus the safe area), straight under it. Read from the final layout: it never moves.
  const plinth = scr.querySelector(".reveal-plinth");
  const place = () => {
    const p = plinth.getBoundingClientRect();
    scr.style.setProperty("--cx", `${Math.round(p.left + p.width / 2)}px`);
    scr.style.setProperty("--cy", `${Math.round(p.top)}px`);
    // the hop's settled top, from layout (getBoundingClientRect would include the jump)
    let top = 0;
    for (let el = hop; el; el = el.offsetParent) top += el.offsetTop;
    top -= window.scrollY;
    hop.style.setProperty("--below", `calc(${Math.round(window.innerHeight - top)}px + env(safe-area-inset-bottom))`);
    scr.classList.add("placed");
  };
  place();

  // The peek shows the top third of the figure, measured from the silhouette's own pixels
  // (each buddy has a different clear space over its head).
  const measurePeek = () => {
    const w = sil.naturalWidth, h = sil.naturalHeight;
    if (!w || !h) return;
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const g = cv.getContext("2d");
    g.drawImage(sil, 0, 0);
    const d = g.getImageData(0, 0, w, h).data;
    const row = (y) => { for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 128) return true; return false; };
    let a = 0, z = h - 1;
    while (a < h && !row(a)) a++;
    while (z > a && !row(z)) z--;
    const k = hop.offsetHeight / h;
    peek.style.setProperty("--peek", `${-Math.round(a * k + ((z - a + 1) * k) / 3)}px`);
    // NEW! sits at the shoulder of this figure: the right edge of its top third.
    const col = (x) => { for (let y = a; y < a + (z - a) / 3; y++) if (d[(y * w + x) * 4 + 3] > 128) return true; return false; };
    let right = w - 1;
    while (right > 0 && !col(right)) right--;
    hop.style.setProperty("--fig-right", `${Math.round(right * k)}px`);
    hop.style.setProperty("--fig-top", `${Math.round(a * k)}px`);
  };
  if (sil.complete && sil.naturalWidth) measurePeek();
  else sil.addEventListener("load", measurePeek, { once: true });

  // The chime with the landing (only when it is called changes; sounds.js is untouched).
  let chimed = false;
  const chime = () => {
    if (chimed || !scr.isConnected) return;
    chimed = true;
    playChime();
  };
  const tChime = setTimeout(chime, ms("--t-burst", scr));
  // Settled: the buddy has a moment on its own, then the buttons come, working, and focus moves
  // to Play again, so a keyboard player can go straight on (and a screen reader says it).
  const settle = () => {
    if (!scr.isConnected) return;
    scr.classList.add("settled");
    showWhenReady([...scr.querySelectorAll(".actions .btn")], HOLD_MS.reveal, () => {
      if (!scr.contains(document.activeElement)) again.focus({ preventScroll: true });
    }, { maxWait: MAX_WAIT_MS });
  };
  const tSettle = setTimeout(settle, ms("--t-settled", scr) + ms("--dur-page"));

  // A tap anywhere (the page's edges too) skips to the settled frame; the chime plays if it
  // hasn't. The listener goes when it has settled or the screen has left.
  const began = performance.now();
  const skip = () => {
    const playing = scr.isConnected && !scr.classList.contains("settled");
    if (playing && leftover(began)) return;
    document.removeEventListener("click", skip);
    if (!playing) return;
    clearTimeout(tChime);
    clearTimeout(tSettle);
    scr.classList.add("done");
    chime();
    settle();
  };
  // from the next task on, so the click that led here can't skip it
  setTimeout(() => document.addEventListener("click", skip), 0);
}
