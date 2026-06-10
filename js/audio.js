// WebAudio synth sounds (no asset files) + optional spoken prompts.

let ctx = null;
let soundOn = true;
let speechOn = true;

export function setSound(on) { soundOn = on; if (!on) speechSynthesis?.cancel(); }
export function getSound() { return soundOn; }

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// Call once on the first user gesture so iOS unlocks audio.
export function unlockAudio() { try { ac(); } catch { /* no audio available */ } }

function tone(freq, t0, dur, { type = 'sine', vol = 0.25, slide = 0 } = {}) {
  const a = ac();
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, a.currentTime + t0);
  if (slide) osc.frequency.linearRampToValueAtTime(freq + slide, a.currentTime + t0 + dur);
  gain.gain.setValueAtTime(0, a.currentTime + t0);
  gain.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, a.currentTime + t0 + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(a.currentTime + t0);
  osc.stop(a.currentTime + t0 + dur + 0.05);
}

export const sfx = {
  tap()     { if (soundOn) tone(620, 0, 0.08, { type: 'triangle', vol: 0.18 }); },
  ding()    { if (!soundOn) return; tone(880, 0, 0.18, { type: 'sine' }); tone(1318, 0.09, 0.3, { type: 'sine' }); },
  buzz()    { if (soundOn) tone(140, 0, 0.3, { type: 'sawtooth', vol: 0.12 }); },
  pop()     { if (soundOn) tone(420, 0, 0.1, { type: 'square', vol: 0.12, slide: 380 }); },
  click()   { if (soundOn) tone(1500, 0, 0.04, { type: 'square', vol: 0.1 }); },
  whoosh()  { if (soundOn) tone(220, 0, 0.4, { type: 'triangle', vol: 0.15, slide: 500 }); },
  boost()   { if (!soundOn) return; tone(500, 0, 0.12, { type: 'square', vol: 0.12, slide: 400 }); tone(900, 0.1, 0.15, { type: 'square', vol: 0.1, slide: 300 }); },
  fanfare() {
    if (!soundOn) return;
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((n, i) => tone(n, i * 0.13, 0.25, { type: 'triangle', vol: 0.22 }));
  },
  sad()     { if (!soundOn) return; tone(330, 0, 0.25, { type: 'triangle', vol: 0.15 }); tone(262, 0.2, 0.4, { type: 'triangle', vol: 0.15 }); },
  honk()    { if (!soundOn) return; tone(330, 0, 0.15, { type: 'sawtooth', vol: 0.15 }); tone(330, 0.2, 0.3, { type: 'sawtooth', vol: 0.15 }); },
};

// Spoken prompts for pre-readers (uses the sound toggle too).
export function say(text) {
  if (!soundOn || !speechOn || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.95;
  u.pitch = 1.15;
  speechSynthesis.speak(u);
}
