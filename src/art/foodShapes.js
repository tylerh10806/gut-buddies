import { FOODS as DEFAULT_FOODS } from "../data/foods.js";
// Returns inner SVG markup (no <svg> wrapper) for a 100x100 viewBox, given a shape name + color.
const shade = (hex, amt) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, (n >> 16) + amt));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 0xff) + amt));
  const b = Math.min(255, Math.max(0, (n & 0xff) + amt));
  return `rgb(${r},${g},${b})`;
};

const builders = {
  roundFruit: (c) => `
    <circle cx="50" cy="55" r="32" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/>
    <path d="M50 23 Q46 12 55 8" stroke="#5b3a21" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="62" cy="6" rx="10" ry="6" fill="#4caf50" transform="rotate(20 62 6)"/>
    <ellipse cx="38" cy="45" rx="9" ry="6" fill="#ffffff" opacity="0.35"/>`,
  crescent: (c) => `
    <path d="M25 75 Q30 20 70 15 Q45 35 45 60 Q45 78 70 82 Q45 92 25 75 Z" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/>`,
  berry: (c) => `
    <circle cx="42" cy="45" r="16" fill="${c}" stroke="${shade(c, -40)}" stroke-width="2"/>
    <circle cx="60" cy="42" r="14" fill="${c}" stroke="${shade(c, -40)}" stroke-width="2"/>
    <circle cx="52" cy="62" r="17" fill="${c}" stroke="${shade(c, -40)}" stroke-width="2"/>
    <path d="M50 22 L46 32 L54 32 Z" fill="#4caf50"/>`,
  cluster: (c) => `
    <circle cx="35" cy="55" r="13" fill="${c}" stroke="${shade(c, -40)}" stroke-width="2"/>
    <circle cx="55" cy="50" r="13" fill="${c}" stroke="${shade(c, -40)}" stroke-width="2"/>
    <circle cx="45" cy="70" r="13" fill="${c}" stroke="${shade(c, -40)}" stroke-width="2"/>
    <circle cx="65" cy="68" r="13" fill="${c}" stroke="${shade(c, -40)}" stroke-width="2"/>
    <circle cx="50" cy="30" r="11" fill="${c}" stroke="${shade(c, -40)}" stroke-width="2"/>`,
  wedge: (c) => `
    <path d="M50 20 L85 82 A45 45 0 0 1 15 82 Z" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/>
    <path d="M50 20 L85 82 A45 45 0 0 1 15 82 Z" fill="none"/>
    <circle cx="45" cy="60" r="3" fill="#2c2c2c" opacity="0.5"/>
    <circle cx="58" cy="68" r="3" fill="#2c2c2c" opacity="0.5"/>`,
  spiky: (c) => `
    <ellipse cx="50" cy="60" rx="26" ry="32" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/>
    <path d="M40 15 L50 30 L60 15 L58 32 L42 32 Z" fill="#4caf50"/>`,
  cone: (c) => `
    <path d="M40 25 L60 25 L52 85 Q50 92 48 85 Z" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/>
    <path d="M42 25 Q50 8 58 25 Z" fill="#4caf50"/>`,
  tree: (c) => `
    <rect x="45" y="60" width="10" height="28" fill="#c78c4d"/>
    <circle cx="50" cy="45" r="24" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/>
    <circle cx="34" cy="55" r="15" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/>
    <circle cx="66" cy="55" r="15" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/>`,
  leafy: (c) => `
    <path d="M50 85 Q20 70 25 35 Q45 45 50 30 Q55 45 75 35 Q80 70 50 85Z" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/>
    <path d="M50 40 L50 80" stroke="${shade(c, -50)}" stroke-width="2" opacity="0.6"/>`,
  bell: (c) => `
    <path d="M50 20 Q75 25 72 55 Q70 85 50 88 Q30 85 28 55 Q25 25 50 20Z" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/>
    <rect x="46" y="10" width="8" height="14" rx="3" fill="#4caf50"/>`,
  log: (c) => `
    <rect x="20" y="42" width="60" height="26" rx="13" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/>
    <ellipse cx="22" cy="55" rx="7" ry="13" fill="${shade(c, 20)}" stroke="${shade(c, -40)}" stroke-width="2"/>`,
  blob: (c) => `
    <path d="M50 20 Q78 25 75 55 Q80 82 50 85 Q20 82 25 55 Q22 25 50 20Z" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/>`,
  grainBowl: (c) => `
    <path d="M15 50 Q50 50 85 50 L78 78 Q50 88 22 78 Z" fill="#eeeeee" stroke="#bbbbbb" stroke-width="3"/>
    <ellipse cx="50" cy="48" rx="35" ry="14" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/>`,
  loaf: (c) => `
    <path d="M18 65 Q18 30 50 28 Q82 30 82 65 Z" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/>
    <rect x="18" y="65" width="64" height="14" fill="${shade(c, -20)}"/>
    <path d="M35 38 Q40 45 35 52" stroke="${shade(c, -50)}" stroke-width="2" fill="none" opacity="0.5"/>
    <path d="M50 35 Q55 43 50 50" stroke="${shade(c, -50)}" stroke-width="2" fill="none" opacity="0.5"/>
    <path d="M65 38 Q70 45 65 52" stroke="${shade(c, -50)}" stroke-width="2" fill="none" opacity="0.5"/>`,
  egg: (c) => `
    <ellipse cx="50" cy="55" rx="28" ry="35" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/>
    <ellipse cx="42" cy="42" rx="7" ry="5" fill="#ffffff" opacity="0.5"/>`,
  cup: (c) => `
    <path d="M28 30 L72 30 L66 82 Q50 90 34 82 Z" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/>
    <ellipse cx="50" cy="30" rx="22" ry="7" fill="${shade(c, 20)}" stroke="${shade(c, -40)}" stroke-width="2"/>`,
  burger: (c) => `
    <path d="M20 45 Q50 20 80 45 Z" fill="#e8b86d" stroke="#a9744f" stroke-width="3"/>
    <rect x="18" y="45" width="64" height="8" fill="#8bc34a"/>
    <rect x="18" y="53" width="64" height="10" fill="${c}"/>
    <rect x="18" y="63" width="64" height="8" fill="#f4d03f"/>
    <path d="M18 71 Q50 84 82 71 L80 78 Q50 90 20 78 Z" fill="#c78c4d" stroke="#a9744f" stroke-width="3"/>`,
  fries: (c) => `
    <path d="M28 45 L72 45 L66 90 L34 90 Z" fill="#e63946" stroke="#a02834" stroke-width="3"/>
    <rect x="33" y="18" width="8" height="35" fill="${c}" stroke="${shade(c, -30)}" stroke-width="2"/>
    <rect x="46" y="12" width="8" height="41" fill="${c}" stroke="${shade(c, -30)}" stroke-width="2"/>
    <rect x="59" y="20" width="8" height="33" fill="${c}" stroke="${shade(c, -30)}" stroke-width="2"/>`,
  chipStack: (c) => `
    <ellipse cx="50" cy="35" rx="26" ry="12" fill="${c}" stroke="${shade(c, -30)}" stroke-width="2"/>
    <ellipse cx="50" cy="50" rx="26" ry="12" fill="${shade(c, -10)}" stroke="${shade(c, -30)}" stroke-width="2"/>
    <ellipse cx="50" cy="65" rx="26" ry="12" fill="${c}" stroke="${shade(c, -30)}" stroke-width="2"/>
    <ellipse cx="50" cy="80" rx="26" ry="12" fill="${shade(c, -10)}" stroke="${shade(c, -30)}" stroke-width="2"/>`,
  swirl: (c) => `
    <circle cx="50" cy="55" r="30" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/>
    <path d="M50 55 m-20 0 a20 20 0 1 1 40 0 a12 12 0 1 1 -24 0 a6 6 0 1 1 12 0" fill="none" stroke="${shade(c, 40)}" stroke-width="4"/>`,
  donut: (c) => `
    <circle cx="50" cy="55" r="32" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/>
    <circle cx="50" cy="55" r="12" fill="#fff" stroke="${shade(c, -40)}" stroke-width="2"/>
    <circle cx="38" cy="42" r="3" fill="#e91e8c"/>
    <circle cx="62" cy="45" r="3" fill="#4fc3e0"/>
    <circle cx="55" cy="70" r="3" fill="#ffd54f"/>
    <circle cx="35" cy="65" r="3" fill="#4caf50"/>`,
  cupcake: (c) => `
    <path d="M30 55 L70 55 L64 85 Q50 90 36 85 Z" fill="#f5deb3" stroke="#c78c4d" stroke-width="3"/>
    <path d="M28 55 Q50 25 72 55 Z" fill="${c}" stroke="${shade(c, -30)}" stroke-width="3"/>
    <circle cx="50" cy="20" r="5" fill="#e63946"/>`,
};

export function foodSVG(shape, color, size = 96) {
  const inner = (builders[shape] || builders.blob)(color);
  return `<svg class="food-art food-shape" viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}

export const SHAPE_LIST = Object.keys(builders);

// Built-in foods have a photo sticker in assets/foods/<id>.webp (made in the
// marketing studio's 2026-12-20-food-art-brainstorm job). It's used whenever
// a food still has its default cartoon shape, so a parent's saved admin edits
// to *other* fields don't hide the new art; choosing a different shape or
// color, or uploading a picture, still wins.
const DEFAULT_ART = new Map(DEFAULT_FOODS.map((f) => [f.id, f.art]));

function photoFor(food) {
  const def = DEFAULT_ART.get(food.id);
  const art = food.art;
  if (!def || !art || art.type !== "shape") return null;
  if (art.shape !== def.shape || String(art.color).toLowerCase() !== def.color.toLowerCase()) return null;
  return `assets/foods/${food.id}.webp`;
}

// Renders a food's art: its photo sticker, an uploaded image (framed in
// white like a sticker so it sits well next to the photos), or a built-in
// cartoon shape.
export function renderFoodArt(food, size = 96) {
  const art = food.art;
  const alt = escapeAttr(food.name);
  const photo = photoFor(food);
  if (photo) {
    return `<img class="food-art food-photo" src="${photo}" width="${size}" height="${size}" alt="${alt}" draggable="false" />`;
  }
  if (art && art.type === "image" && art.src) {
    return `<span class="food-art food-upload" style="--art:${size}px"><img src="${art.src}" alt="${alt}" draggable="false" /></span>`;
  }
  if (art && art.type === "shape") {
    return foodSVG(art.shape, art.color, size);
  }
  return foodSVG("blob", "#cccccc", size);
}

function escapeAttr(s) {
  return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
