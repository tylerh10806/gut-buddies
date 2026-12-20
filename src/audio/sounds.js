let ctx;
function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  return ctx;
}

export function resumeAudio() {
  const c = getCtx();
  if (c.state === "suspended") c.resume();
}

// A soft, round "mmf" bite with a little pop, so it reads as yummy rather
// than crunchy. volume 0..1.
export function playChomp(volume = 1) {
  const c = getCtx();
  const t = c.currentTime + 0.01;
  const len = c.sampleRate * 0.09;
  const buffer = c.createBuffer(1, len, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const noise = c.createBufferSource();
  noise.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(700, t);
  filter.frequency.exponentialRampToValueAtTime(180, t + 0.08);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.22 * volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  noise.connect(filter).connect(gain).connect(c.destination);
  noise.start(t);
  noise.stop(t + 0.1);

  const pop = c.createOscillator();
  pop.type = "sine";
  pop.frequency.setValueAtTime(320, t);
  pop.frequency.exponentialRampToValueAtTime(160, t + 0.07);
  const popGain = c.createGain();
  popGain.gain.setValueAtTime(0.0001, t);
  popGain.gain.exponentialRampToValueAtTime(0.18 * volume, t + 0.01);
  popGain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
  pop.connect(popGain).connect(c.destination);
  pop.start(t);
  pop.stop(t + 0.09);
}

// A soft low "gulp": a short downward glide.
export function playGulp() {
  const c = getCtx();
  const t = c.currentTime + 0.01;
  const osc = c.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(330, t);
  osc.frequency.exponentialRampToValueAtTime(140, t + 0.22);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.2, t + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + 0.26);
}

// A quick, quiet rising sparkle (the tummy glow).
export function playSparkle() {
  const c = getCtx();
  [659.25, 880, 1174.66, 1567.98, 2093].forEach((freq, i) => {
    const t = c.currentTime + 0.3 + i * 0.13;
    const osc = c.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = freq;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.1, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.36);
  });
}

export function playChime() {
  const c = getCtx();
  if (c.state === "suspended") c.resume();
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;
    const t = c.currentTime + i * 0.12;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.25, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.4);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.42);
  });
}
