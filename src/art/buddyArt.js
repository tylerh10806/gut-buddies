// Gut buddy art: pre-rendered vinyl-toy images in assets/buddies/.
// Each image is a square frame with the buddy standing in it; FEET is the row
// (out of 1024) where its feet touch the ground, so shelves can stand buddies
// on the wood regardless of how much empty space surrounds each one.
// Locked buddies use grey silhouettes drawn in the same frame (assets/buddies/locked/).
// The art comes from the marketing studio job "2026-12-19-buddy-character-redesign";
// the shelf job's tools/export-game-assets.py regenerates these files.

const FEET = {
  sludge: 874,
  muck: 856,
  grubb: 864,
  peb: 860,
  fenn: 855,
  zog: 843,
  flare: 861,
  buzzo: 866,
  nova: 866,
  starbeam: 866,
};

export function buddySrc(buddy, { locked = false } = {}) {
  return `assets/buddies/${locked ? "locked/" : ""}${buddy.id}.webp`;
}

// Fraction of the frame height below the feet, used to sink the image so the
// feet land on a surface.
export function buddyFootGap(buddy) {
  return 1 - (FEET[buddy.id] ?? 866) / 1024;
}

export function buddyImg(buddy, { locked = false, size, className = "" } = {}) {
  const sizeAttrs = size ? ` width="${size}" height="${size}"` : "";
  const alt = locked ? "Locked gut buddy" : buddy.name;
  return `<img class="buddy-img ${className}" src="${buddySrc(buddy, { locked })}" alt="${alt}"${sizeAttrs} draggable="false" />`;
}
