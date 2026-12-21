// Small shared UI pieces for the screens (direction B, the UI studio's standards):
// icons for buttons (every button has a picture next to its word, type.md rule 6),
// reading motion tokens from CSS, and the page turn between screens (motion.md rule 2).

const svg = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;

export const ICON = {
  play: svg('<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>'),
  next: svg('<path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'),
  back: svg('<path d="M19 12H6M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'),
  spoon: svg('<ellipse cx="8.5" cy="8" rx="4.6" ry="5.6" transform="rotate(-45 8.5 8)" fill="currentColor"/><path d="M11.5 11.5L20 20" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>'),
  skip: svg('<path d="M3 5.5v13l8.5-6.5zM12 5.5v13l8.5-6.5z" fill="currentColor"/>'),
  again: svg('<path d="M19 12a7 7 0 1 1-2.1-5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M19.5 3.5v5h-5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'),
  shelf: svg('<circle cx="7" cy="7" r="3" fill="currentColor"/><circle cx="17" cy="7" r="3" fill="currentColor"/><rect x="2" y="11" width="20" height="2.6" rx="1.3" fill="currentColor"/><circle cx="7" cy="17" r="2.6" fill="currentColor"/><circle cx="17" cy="17" r="2.6" fill="currentColor"/><rect x="2" y="20" width="20" height="2.6" rx="1.3" fill="currentColor"/>'),
  help: svg('<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M9.3 9.4a2.8 2.8 0 1 1 3.9 2.6c-.8.4-1.2.9-1.2 1.8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="17.3" r="1.5" fill="currentColor"/>'),
  home: svg('<path d="M3.5 11.5L12 4l8.5 7.5M6 10v9.5h4.5V15h3v4.5H18V10" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>'),
};

// A button's inner HTML: icon then word.
export const label = (icon, word) => `${ICON[icon]}<span>${word}</span>`;

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// A motion token in ms, read where it applies (the reveal's times are calc()s of tokens set on
// the screen): the browser resolves it as a transition duration.
export function ms(name, el = document.documentElement) {
  const probe = document.createElement("i");
  probe.style.cssText = `position:absolute;visibility:hidden;transition-duration:var(${name})`;
  el.appendChild(probe);
  const v = getComputedStyle(probe).transitionDuration;
  probe.remove();
  return parseFloat(v) * (v.endsWith("ms") ? 1 : 1000) || 0;
}
export const token = (name, el = document.documentElement) => getComputedStyle(el).getPropertyValue(name).trim();

// Page turn between screens: the old screen is kept for one --dur-page as a page that turns
// away over the new one. Call before a screen renders into #app. Reduced motion: the new
// screen fades in (--dur-quick) instead.
export function turnPage(app) {
  markStep();
  document.querySelectorAll(".page-turn").forEach((l) => l.remove());
  const old = app.firstElementChild;
  if (!old) return;
  if (reducedMotion()) {
    queueMicrotask(() => app.firstElementChild && app.firstElementChild.classList.add("page-fade"));
    return;
  }
  const r = old.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.className = "page-turn";
  layer.setAttribute("aria-hidden", "true");
  layer.inert = true;
  const copy = old.cloneNode(true);
  copy.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
  Object.assign(copy.style, { position: "absolute", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, margin: 0 });
  layer.appendChild(copy);
  document.body.appendChild(layer);
  // A timer, not animationend: the layer must never stay over the game.
  setTimeout(() => layer.remove(), ms("--dur-page") + 50);
}

// One tap does one thing. A child taps a button again and again; when the tap changes the step
// (a new screen, "Yum yum!" turning into "Skip", the reveal settling), the next taps of that
// same burst would press whatever is now under the finger. So taps in the same spot within
// TAP_BURST_MS of each other are one burst, and once the step has changed, the rest of the
// burst does nothing. A tap somewhere else, or after a short pause, always works at once.
const TAP_BURST_MS = 700;
const SAME_SPOT_PX = 80; // about one button
let stepAt = 0;
export const markStep = () => (stepAt = performance.now());

export function guardTaps() {
  let last = { t: -Infinity, x: 0, y: 0 };
  let burstAt = 0;
  window.addEventListener(
    "click",
    (e) => {
      if (!e.isTrusted) return;
      let { clientX: x, clientY: y } = e;
      if (e.detail === 0) {
        // the keyboard (a held Enter repeats): the button is the spot
        const r = e.target.getBoundingClientRect();
        x = r.left + r.width / 2;
        y = r.top + r.height / 2;
      }
      const t = e.timeStamp;
      const again = t - last.t < TAP_BURST_MS && Math.hypot(x - last.x, y - last.y) < SAME_SPOT_PX;
      if (!again) burstAt = t;
      last = { t, x, y };
      if (burstAt < stepAt) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true
  );
}
