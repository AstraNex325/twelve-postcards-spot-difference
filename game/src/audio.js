// WebAudio sound kit: no audio files, every cue is a tiny oscillator phrase.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, at, dur, type = "sine", gain = 0.12) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, c.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + at); o.stop(c.currentTime + at + dur + 0.02);
}
export const sfx = {
  find(streak = 0) { const b = 660 + Math.min(streak, 8) * 45; tone(b, 0, 0.14); tone(b * 1.5, 0.07, 0.18); },
  miss() { tone(140, 0, 0.22, "triangle", 0.16); tone(98, 0.05, 0.26, "triangle", 0.12); },
  hint() { tone(880, 0, 0.12, "sine", 0.07); tone(1174, 0.1, 0.16, "sine", 0.07); },
  tick() { tone(1046, 0, 0.05, "square", 0.035); },
  stamp() { tone(392, 0, 0.16, "triangle", 0.14); tone(523, 0.1, 0.16, "triangle", 0.14); tone(784, 0.2, 0.3); },
  fanfare() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.32, "triangle", 0.13)); },
  flip() { tone(440, 0, 0.07, "sine", 0.05); tone(587, 0.05, 0.09, "sine", 0.05); },
};
