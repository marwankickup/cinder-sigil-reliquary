// WebAudio synth sound effects — no audio files, everything is oscillators.
let ctx = null;
let muted = false;
export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.12, slide = 0, delay = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator(); const gain = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain); gain.connect(a.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
export function sfx(name) {
  switch (name) {
    case 'click': tone(660, 0.07, 'triangle', 0.08); break;
    case 'card': tone(440, 0.1, 'triangle', 0.1, 220); tone(880, 0.08, 'sine', 0.06, 0, 0.04); break;
    case 'hit': tone(160, 0.16, 'sawtooth', 0.14, -90); tone(90, 0.2, 'square', 0.08, -40, 0.02); break;
    case 'block': tone(240, 0.12, 'square', 0.08, 60); break;
    case 'endturn': tone(330, 0.12, 'triangle', 0.1, -110); break;
    case 'hurt': tone(200, 0.2, 'sawtooth', 0.12, -120); break;
    case 'win': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, 0, i * 0.1)); break;
    case 'lose': [392, 330, 262, 196].forEach((f, i) => tone(f, 0.28, 'triangle', 0.11, 0, i * 0.14)); break;
    case 'gold': tone(1180, 0.09, 'sine', 0.08); tone(1560, 0.12, 'sine', 0.07, 0, 0.06); break;
    case 'relic': [659, 880, 1318].forEach((f, i) => tone(f, 0.2, 'sine', 0.1, 0, i * 0.08)); break;
    case 'potion': tone(520, 0.14, 'sine', 0.1, 260); break;
    default: tone(500, 0.08, 'triangle', 0.07);
  }
}
