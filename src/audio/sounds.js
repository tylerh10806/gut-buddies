let ctx;
function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  return ctx;
}

// A single "chomp": filtered noise burst + a quick pitch thump, like a bite.
function chomp(time) {
  const c = getCtx();
  const bufferSize = c.sampleRate * 0.12;
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const noise = c.createBufferSource();
  noise.buffer = buffer;

  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1200, time);
  filter.frequency.exponentialRampToValueAtTime(200, time + 0.1);

  const gain = c.createGain();
  gain.gain.setValueAtTime(0.5, time);
  gain.gain.exponentialRampToValueAtTime(0.01, time + 0.12);

  noise.connect(filter).connect(gain).connect(c.destination);
  noise.start(time);
  noise.stop(time + 0.13);

  const thump = c.createOscillator();
  thump.type = "sine";
  thump.frequency.setValueAtTime(120, time);
  thump.frequency.exponentialRampToValueAtTime(60, time + 0.08);
  const thumpGain = c.createGain();
  thumpGain.gain.setValueAtTime(0.3, time);
  thumpGain.gain.exponentialRampToValueAtTime(0.01, time + 0.09);
  thump.connect(thumpGain).connect(c.destination);
  thump.start(time);
  thump.stop(time + 0.1);
}

export function playChewSequence(count = 6, onDone) {
  const c = getCtx();
  if (c.state === "suspended") c.resume();
  const start = c.currentTime + 0.05;
  for (let i = 0; i < count; i++) {
    chomp(start + i * 0.32);
  }
  if (onDone) setTimeout(onDone, count * 320 + 200);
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
