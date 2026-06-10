// Ramp Room — pick a ramp so the test car stops on the star patch.
// Science idea: a taller ramp makes the car roll faster and farther.

import { el, confetti } from '../util.js';

const GROUND = 470;        // y of the ground line
const RAMP_BASE_X = 340;   // where the slope meets the ground
const RAMP_TOP_X = 90;

const RAMPS = {
  low:  { h: 90,  roll: 170, label: 'small' },
  mid:  { h: 170, roll: 330, label: 'medium' },
  high: { h: 250, roll: 490, label: 'BIG' },
};

// Which ramp lands on the target each round (target drawn at base + roll).
const ROUNDS = ['low', 'high', 'mid'];
const ZONE_HALF = 60;

export function rampGame(root, ctx) {
  let round = 0;
  let selected = 'low';
  let rolling = false;
  let raf = 0;

  const scene = el('div', { class: 'game-scene' }, root);
  el('div', { class: 'prompt-bar', text: '⛰️ Pick a ramp — stop on the star!' }, scene);
  const dots = el('div', { class: 'round-dots' }, scene);
  ROUNDS.forEach(() => el('span', {}, dots));

  const svg = el('svg', {
    width: 960, height: 600, viewBox: '0 0 960 600',
    style: 'position:absolute;inset:0;',
  }, scene);

  // ground
  el('rect', { x: 0, y: GROUND, width: 960, height: 130, fill: '#6cc24a' }, svg);
  el('rect', { x: 0, y: GROUND, width: 960, height: 10, fill: '#57a83a' }, svg);

  const targetG = el('g', {}, svg);
  const rampG = el('g', {}, svg);
  const carG = el('g', {}, svg);
  carG.innerHTML = `
    <rect x="-34" y="-36" width="68" height="26" rx="10" fill="#b07cff" stroke="#3b3354" stroke-width="4"/>
    <rect x="-16" y="-52" width="32" height="20" rx="7" fill="#aee9ff" stroke="#3b3354" stroke-width="4"/>
    <circle cx="-18" cy="-8" r="11" fill="#3b3354"/><circle cx="-18" cy="-8" r="5" fill="#ffd23f"/>
    <circle cx="18" cy="-8" r="11" fill="#3b3354"/><circle cx="18" cy="-8" r="5" fill="#ffd23f"/>`;

  // ramp picker buttons
  const btnWrap = el('div', { class: 'ramp-btns' }, scene);
  const btns = {};
  for (const [key, r] of Object.entries(RAMPS)) {
    const b = el('button', { class: 'ramp-btn' }, btnWrap);
    b.innerHTML = `<svg width="80" height="56" viewBox="0 0 80 56">
        <polygon points="4,52 4,${52 - r.h * 0.18} 76,52" fill="#d9a35e" stroke="#3b3354" stroke-width="3"/>
      </svg><span>${r.label}</span>`;
    b.addEventListener('click', () => {
      if (rolling) return;
      selected = key;
      ctx.sfx.tap();
      paint();
    });
    btns[key] = b;
  }

  const goBtn = el('button', { class: 'big-btn green go-btn', text: '🚦 GO!' }, scene);
  goBtn.addEventListener('click', launch);

  ctx.say('Pick a ramp, then press go. Stop on the star!');
  paint();

  function targetX() { return RAMP_BASE_X + RAMPS[ROUNDS[round]].roll; }

  function paint() {
    const r = RAMPS[selected];
    // ramp
    rampG.innerHTML = `
      <polygon points="${RAMP_TOP_X},${GROUND} ${RAMP_TOP_X},${GROUND - r.h} ${RAMP_BASE_X},${GROUND}"
        fill="#d9a35e" stroke="#3b3354" stroke-width="5" stroke-linejoin="round"/>
      <rect x="${RAMP_TOP_X - 14}" y="${GROUND - r.h - 8}" width="44" height="10" rx="4" fill="#b5651d" stroke="#3b3354" stroke-width="3"/>`;
    // target patch + star
    const tx = targetX();
    targetG.innerHTML = `
      <rect x="${tx - ZONE_HALF}" y="${GROUND}" width="${ZONE_HALF * 2}" height="14" rx="6" fill="#ffd23f" stroke="#3b3354" stroke-width="3"/>
      <text x="${tx}" y="${GROUND - 16}" font-size="44" text-anchor="middle">⭐</text>`;
    // car waits at the top of the ramp
    setCarOnRamp(0);
    for (const [key, b] of Object.entries(btns)) b.classList.toggle('selected', key === selected);
  }

  // t: 0 at ramp top → 1 at ramp base
  function setCarOnRamp(t) {
    const r = RAMPS[selected];
    const x = RAMP_TOP_X + (RAMP_BASE_X - RAMP_TOP_X) * t;
    const y = GROUND - r.h * (1 - t);
    const ang = Math.atan2(r.h, RAMP_BASE_X - RAMP_TOP_X) * 180 / Math.PI;
    carG.setAttribute('transform', `translate(${x + 20 * (1 - t)}, ${y}) rotate(${ang * (1 - t * 0.2)})`);
  }

  function launch() {
    if (rolling) return;
    rolling = true;
    goBtn.disabled = true;
    ctx.sfx.whoosh();
    const r = RAMPS[selected];
    const stopX = RAMP_BASE_X + r.roll + (Math.random() * 14 - 7);
    const slideT = 500 + r.h;          // taller ramp: a touch longer on the slope
    const rollT = 700 + r.roll * 1.3;  // and a longer roll-out
    const t0 = performance.now();

    function tick(now) {
      const t = now - t0;
      if (t < slideT) {
        setCarOnRamp(easeIn(t / slideT));
      } else if (t < slideT + rollT) {
        const p = easeOut((t - slideT) / rollT);
        const x = RAMP_BASE_X + (stopX - RAMP_BASE_X) * p;
        carG.setAttribute('transform', `translate(${x}, ${GROUND})`);
      } else {
        carG.setAttribute('transform', `translate(${stopX}, ${GROUND})`);
        return settle(stopX);
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
  }

  function settle(stopX) {
    rolling = false;
    goBtn.disabled = false;
    if (Math.abs(stopX - targetX()) <= ZONE_HALF + 14) {
      dots.children[round].classList.add('done');
      ctx.sfx.ding();
      confetti(60, stopX, GROUND - 40);
      setTimeout(() => {
        round++;
        if (round < ROUNDS.length) {
          ctx.sfx.pop();
          ctx.say(round === 1 ? 'The star moved far away! Which ramp rolls farthest?' : 'One more!');
          paint();
        } else {
          ctx.reward('body');
        }
      }, 1100);
    } else {
      ctx.sfx.sad();
      const short = stopX < targetX();
      ctx.say(short ? 'Too short! Try a bigger ramp.' : 'Too far! Try a smaller ramp.');
      setTimeout(paint, 1100);
    }
  }

  const easeIn = (t) => t * t;
  const easeOut = (t) => 1 - (1 - t) * (1 - t);

  return { destroy: () => cancelAnimationFrame(raf) };
}
