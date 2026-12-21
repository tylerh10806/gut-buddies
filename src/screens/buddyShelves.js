import { GUT_BUDDIES } from "../data/gutBuddies.js";
import { buddyImg, buddyFootGap } from "../art/buddyArt.js";

// Two wall shelves, 5 buddies each in tier order. Unlocked buddies stand on the
// wood; locked ones are grey silhouettes over a blank plate. Plates carry the name only on
// shelves 800px or wider (CSS, standards/type.md rule 7); no tier numbers.
//
// Geometry is measured from the shelf images (percent of the image's width for
// x, of its height for y): the plank's left/right ends, the line on the top
// surface where feet land, and the middle of the front edge for name plates.
const SHELVES = [
  { src: "assets/shelf/shelf-a.webp", plank: [6.4, 96.82], stand: 24.4, plate: 36.97 },
  { src: "assets/shelf/shelf-b.webp", plank: [6.03, 96.84], stand: 24.91, plate: 35.75 },
];
const PER_SHELF = 5;

// Mirrored on the shelf so the row doesn't look like ten identical poses.
const MIRRORED = new Set(["muck", "peb", "flare", "nova"]);

/**
 * @param {object} opts
 * @param {Object<string, number>} opts.counts  buddy id -> times earned (0/missing = locked)
 * @param {string|null} [opts.highlightId]  buddy to spotlight (the one just earned)
 * @param {boolean} [opts.revealNew]  animate the highlighted buddy replacing its silhouette
 */
export function renderBuddyShelves({ counts, highlightId = null, revealNew = false }) {
  const rows = [];
  for (let r = 0; r < SHELVES.length; r++) {
    const shelf = SHELVES[r];
    const buddies = GUT_BUDDIES.slice(r * PER_SHELF, (r + 1) * PER_SHELF);
    const [left, right] = shelf.plank;
    const slotW = (right - left) / PER_SHELF;

    const slots = buddies
      .map((b, i) => {
        const count = counts[b.id] || 0;
        const unlocked = count > 0;
        const highlight = b.id === highlightId;
        const x = left + slotW * (i + 0.5);
        const classes = [
          "shelf-slot",
          MIRRORED.has(b.id) ? "mirrored" : "",
          highlight ? "highlight" : "",
          highlight && revealNew ? "reveal-new" : "",
        ].join(" ");
        // A newly earned buddy starts as its silhouette, which then gives way to the real one.
        const art =
          highlight && revealNew
            ? buddyImg(b, { locked: true, className: "slot-silhouette" }) + buddyImg(b, { className: "slot-real" })
            : buddyImg(b, { locked: !unlocked });
        return `
          <div class="${classes}" style="left:${x}%; --foot-gap:${buddyFootGap(b)}">
            ${art}
            ${count > 1 ? `<span class="shelf-count"><span aria-hidden="true">x${count}</span><span class="visually-hidden">earned ${count} times</span></span>` : ""}
          </div>`;
      })
      .join("");

    const plates = buddies
      .map((b, i) => {
        const unlocked = (counts[b.id] || 0) > 0;
        const x = left + slotW * (i + 0.5);
        return `
          <div class="shelf-plate ${unlocked ? "" : "locked"}" style="left:${x}%; top:${shelf.plate}%">${unlocked ? `<span class="plate-name">${b.name}</span>` : ""}</div>`;
      })
      .join("");

    rows.push(`
      <div class="shelf-row">
        <div class="shelf-wood">
          <img class="shelf-img" src="${shelf.src}" alt="" draggable="false" />
          <div class="shelf-items" style="top:${shelf.stand}%">${slots}</div>
          ${plates}
        </div>
      </div>`);
  }
  return `<div class="buddy-shelves">${rows.join("")}</div>`;
}
