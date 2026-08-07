// Renders a full gut buddy: body shape (by tier "shape") + a face (by "face" mood).
const shade = (hex, amt) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, (n >> 16) + amt));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 0xff) + amt));
  const b = Math.min(255, Math.max(0, (n & 0xff) + amt));
  return `rgb(${r},${g},${b})`;
};

const bodies = {
  sludge: (c1, c2) => `
    <path d="M20 70 Q15 45 35 30 Q30 15 50 18 Q70 10 78 28 Q92 35 85 55 Q95 70 80 82 Q75 95 55 90 Q35 98 25 85 Q10 82 20 70 Z" fill="${c1}" stroke="${shade(c2, -20)}" stroke-width="3"/>
    <ellipse cx="35" cy="60" rx="6" ry="4" fill="${c2}" opacity="0.6"/>
    <ellipse cx="65" cy="70" rx="8" ry="5" fill="${c2}" opacity="0.6"/>`,
  blob: (c1, c2) => `
    <path d="M50 12 Q80 15 82 45 Q88 70 65 88 Q50 96 35 88 Q12 70 18 45 Q20 15 50 12Z" fill="${c1}" stroke="${shade(c2, -20)}" stroke-width="3"/>`,
  rock: (c1, c2) => `
    <path d="M50 15 L78 30 L85 60 L65 90 L35 90 L15 60 L22 30 Z" fill="${c1}" stroke="${shade(c2, -20)}" stroke-width="3"/>`,
  droplet: (c1, c2) => `
    <path d="M50 10 Q80 50 80 68 A30 30 0 1 1 20 68 Q20 50 50 10Z" fill="${c1}" stroke="${shade(c2, -20)}" stroke-width="3"/>`,
  diamond: (c1, c2) => `
    <path d="M50 8 L88 45 L65 92 L35 92 L12 45 Z" fill="${c1}" stroke="${shade(c2, -20)}" stroke-width="3"/>`,
  flame: (c1, c2) => `
    <path d="M50 8 Q65 30 58 45 Q80 40 82 65 Q84 92 50 96 Q16 92 18 65 Q20 40 42 45 Q35 30 50 8Z" fill="${c1}" stroke="${shade(c2, -20)}" stroke-width="3"/>`,
  hexagon: (c1, c2) => `
    <path d="M50 6 L88 28 L88 72 L50 94 L12 72 L12 28 Z" fill="${c1}" stroke="${shade(c2, -20)}" stroke-width="3"/>`,
  burst: (c1, c2) => `
    <path d="M50 4 L58 30 L82 18 L66 40 L94 44 L66 52 L82 76 L58 62 L50 90 L42 62 L18 76 L34 52 L6 44 L34 40 L18 18 L42 30Z" fill="${c1}" stroke="${shade(c2, -20)}" stroke-width="3"/>`,
  star: (c1, c2) => `
    <path d="M50 4 L61 36 L96 36 L68 57 L79 90 L50 70 L21 90 L32 57 L4 36 L39 36Z" fill="${c1}" stroke="${shade(c2, -20)}" stroke-width="3"/>`,
};

const faces = {
  grumpy: `
    <circle cx="40" cy="48" r="5" fill="#2c2c2c"/>
    <circle cx="62" cy="48" r="5" fill="#2c2c2c"/>
    <path d="M32 40 L46 44" stroke="#2c2c2c" stroke-width="3" stroke-linecap="round"/>
    <path d="M70 40 L56 44" stroke="#2c2c2c" stroke-width="3" stroke-linecap="round"/>
    <path d="M38 68 Q50 58 62 68" stroke="#2c2c2c" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  meh: `
    <circle cx="40" cy="48" r="5" fill="#2c2c2c"/>
    <circle cx="62" cy="48" r="5" fill="#2c2c2c"/>
    <path d="M38 66 L64 66" stroke="#2c2c2c" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  content: `
    <path d="M32 46 Q40 40 48 46" stroke="#2c2c2c" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M54 46 Q62 40 70 46" stroke="#2c2c2c" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M36 62 Q50 74 64 62" stroke="#2c2c2c" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  happy: `
    <circle cx="40" cy="47" r="6" fill="#2c2c2c"/>
    <circle cx="62" cy="47" r="6" fill="#2c2c2c"/>
    <circle cx="42" cy="45" r="2" fill="#fff"/>
    <circle cx="64" cy="45" r="2" fill="#fff"/>
    <path d="M34 62 Q50 80 68 62" stroke="#2c2c2c" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  excited: `
    <path d="M32 44 Q40 34 48 44" stroke="#2c2c2c" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M54 44 Q62 34 70 44" stroke="#2c2c2c" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M32 60 Q50 86 70 60 Q50 74 32 60Z" fill="#7a1f3d"/>
    <path d="M32 60 Q50 86 70 60" stroke="#2c2c2c" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  beaming: `
    <path d="M30 42 Q40 30 50 42" stroke="#2c2c2c" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M52 42 Q62 30 72 42" stroke="#2c2c2c" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M28 58 Q51 92 74 58 Q51 76 28 58Z" fill="#c0392b"/>
    <path d="M28 58 Q51 92 74 58" stroke="#2c2c2c" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M40 66 L44 70 L64 63" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
};

export function buddySVG(buddy, size = 160) {
  const [c1, c2] = buddy.colors;
  const body = (bodies[buddy.shape] || bodies.blob)(c1, c2);
  const face = faces[buddy.face] || faces.meh;
  const glow = buddy.tier >= 9 ? `<circle cx="50" cy="50" r="48" fill="url(#glow)" opacity="0.6"/>` : "";
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="glow"><stop offset="0%" stop-color="#fff8d0"/><stop offset="100%" stop-color="#fff8d0" stop-opacity="0"/></radialGradient>
    </defs>
    ${glow}
    ${body}
    ${face}
  </svg>`;
}
