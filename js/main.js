// Gadget Grove — boot, screen router, title + garage screens, reward overlay.

import { $, el, fitStage, confetti, STAGE_W } from './util.js';
import { sfx, say, setSound, getSound, unlockAudio } from './audio.js';
import { state, save, PARTS, partsCollected, allPartsCollected, resetProgress } from './state.js';
import { roverSVG, gearSVG } from './art.js';
import { gearsGame } from './games/gears.js';
import { magnetGame } from './games/magnet.js';
import { rampGame } from './games/ramp.js';
import { circuitGame } from './games/circuit.js';
import { buildScreen } from './build.js';
import { raceScreen } from './race.js';

const screenRoot = $('#screen');
let current = null;

// Shared context handed to every screen module.
export const ctx = {
  go, sfx, say, confetti, state, save,
  reward, PARTS,
};

const screens = {
  title: titleScreen,
  garage: garageScreen,
  gears: gearsGame,
  magnet: magnetGame,
  ramp: rampGame,
  circuit: circuitGame,
  build: buildScreen,
  race: raceScreen,
};

function go(name) {
  current?.destroy?.();
  screenRoot.innerHTML = '';
  $('#overlay').classList.add('hidden');
  $('#overlay').innerHTML = '';
  $('#btn-home').classList.toggle('hidden', name === 'title');
  current = screens[name](screenRoot, ctx) || null;
}

// ---- Reward overlay: "You got the WHEELS!" ----
function reward(partId, then = () => go('garage')) {
  state.parts[partId] = true;
  save();
  const p = PARTS[partId];
  const ov = $('#overlay');
  ov.innerHTML = '';
  ov.classList.remove('hidden');
  const burst = el('div', { class: 'reward-burst' }, ov);
  el('div', { class: 'part-art', text: p.emoji }, burst);
  el('div', { class: 'reward-text', text: `You got the ${p.name.toUpperCase()}!` }, ov);
  el('div', { class: 'reward-sub', text: `${partsCollected()} of 4 parts found` }, ov);
  const btn = el('button', { class: 'big-btn green', text: '➜  Back to the garage' }, ov);
  btn.addEventListener('click', () => { sfx.tap(); then(); });
  sfx.fanfare();
  confetti(140);
  say(`Hooray! You got the ${p.name}!`);
}

// ---- Title screen ----
function titleScreen(root) {
  const s = el('div', { class: 'title-screen' }, root);

  // decorative gears
  const deco = [
    [70, 70, 60, '#ffd23f'], [870, 110, 48, '#4ecdc4'],
    [120, 480, 44, '#b07cff'], [840, 470, 64, '#ff7b54'],
  ];
  deco.forEach(([x, y, r, c], i) => {
    const d = el('div', { class: 'title-gear' + (i % 2 ? ' rev' : ''), html: gearSVG(r, 10, c) }, s);
    d.style.left = `${x - r}px`; d.style.top = `${y - r}px`;
    d.style.position = 'absolute';
  });

  el('h1', { class: 'logo', html: 'Gadget <span class="grove">Grove</span>' }, s);
  el('div', { class: 'tagline', text: '🔧 Build it. Race it! 🏁' }, s);

  const play = el('button', { class: 'big-btn green pulse', text: '▶  PLAY' }, s);
  play.addEventListener('click', () => {
    unlockAudio();
    sfx.ding();
    go('garage');
  });

  if (partsCollected() > 0 || state.built) {
    const reset = el('button', {
      class: 'big-btn',
      text: '↺ Start over',
      style: 'font-size:20px;padding:10px 24px;margin-top:18px;',
    }, s);
    reset.addEventListener('click', () => {
      sfx.pop();
      resetProgress();
      go('title');
    });
  }
  say('Welcome to Gadget Grove! Press play!');
}

// ---- Garage hub ----
function garageScreen(root) {
  const s = el('div', { class: 'stations' }, root);
  el('div', { class: 'garage-title', text: '🔧 My Garage — find the missing parts!' }, s);

  // rover preview in the middle
  const pad = el('div', { class: 'garage-pad' }, s);
  el('div', { class: 'veh-holder', html: roverSVG(state.parts) }, pad);
  el('div', { class: 'parts-count', text: `${partsCollected()} / 4 parts` }, pad);

  // four stations in the corners
  const layout = {
    gears:   { x: 38,  y: 88 },
    magnet:  { x: 726, y: 88 },
    ramp:    { x: 38,  y: 350 },
    circuit: { x: 726, y: 350 },
  };
  const icons = { gears: '🛞', magnet: '🧲', ramp: '⛰️', circuit: '💡' };

  for (const [partId, p] of Object.entries(PARTS)) {
    const pos = layout[p.station];
    const done = state.parts[partId];
    const b = el('button', { class: 'station' + (done ? ' done' : '') }, s);
    b.style.left = `${pos.x}px`; b.style.top = `${pos.y}px`;
    el('div', { class: 'icon', text: icons[p.station] }, b);
    el('div', { class: 'label', text: p.stationName }, b);
    el('div', { class: 'earn', text: done ? `${p.emoji} ${p.name} found!` : `find the ${p.name} ${p.emoji}` }, b);
    b.addEventListener('click', () => {
      sfx.tap();
      go(p.station); // replaying a finished station is allowed — kids love repeats
    });
  }

  if (allPartsCollected()) {
    const cta = el('button', {
      class: 'big-btn green pulse build-cta',
      text: state.built ? '🏁  RACE!' : '🔧  BUILD IT!',
    }, s);
    cta.addEventListener('click', () => { sfx.whoosh(); go(state.built ? 'race' : 'build'); });
    say(state.built ? 'Your rover is ready. Time to race!' : 'You found every part! Time to build your rover!');
  } else {
    say('Tap a workshop to find a missing part!');
  }
}

// ---- HUD buttons ----
$('#btn-home').addEventListener('click', () => { sfx.tap(); go('title'); });

const sndBtn = $('#btn-sound');
function paintSound() {
  sndBtn.textContent = getSound() ? '🔊' : '🔇';
  sndBtn.classList.toggle('off', !getSound());
}
sndBtn.addEventListener('click', () => {
  setSound(!getSound());
  state.sound = getSound();
  save();
  paintSound();
  sfx.tap();
});

// ---- Boot ----
setSound(state.sound !== false);
paintSound();
fitStage();
window.addEventListener('resize', fitStage);
window.addEventListener('pointerdown', unlockAudio, { once: true });
go('title');
