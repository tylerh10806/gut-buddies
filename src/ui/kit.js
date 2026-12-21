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

// A press is for the screen the child is looking at. A button that ends a step (Yum yum!, Skip,
// Play again, My buddies) is held for a moment after it is ready (holdButtons): earlier presses
// do nothing, so a second thumb, steady tapping or a held Enter can't skip the eating or the
// reveal. The first press after that works. A key that repeats (held) never presses a button.
export const HOLD_MS = { eat: 700, skip: 1500, reveal: 1000 };

export function holdButtons(buttons, delay) {
  const at = performance.now() + delay;
  buttons.forEach((b) => (b.dataset.readyAt = at));
}

export function guardPresses() {
  window.addEventListener(
    "click",
    (e) => {
      const b = e.isTrusted && e.target.closest && e.target.closest("[data-ready-at]");
      if (b && performance.now() < Number(b.dataset.readyAt)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true
  );
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.repeat && e.target.closest && e.target.closest("button")) e.preventDefault();
    },
    true
  );
}
