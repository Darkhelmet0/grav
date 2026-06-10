// The big race! Your rover vs. Sprocket the robot.
// Tap the stars for a speed boost. Gentle rubber-banding keeps it close,
// and boosts make an attentive kid win.

import { el, confetti, floatNote, STAGE_W } from './util.js';
import { roverSVG } from './art.js';

const FINISH = 100;
const PLAYER_BASE = 7.2;
const RIVAL_BASE = 7.9;

export function raceScreen(root, ctx) {
  let raf = 0;
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  let playerP = 0, rivalP = 0, boost = 0;
  let running = false, finished = false;
  let last = 0;

  const scene = el('div', { class: 'race-sky game-scene' }, root);

  // scenery
  el('div', { text: '🌞', style: 'position:absolute;left:60px;top:40px;font-size:70px;' }, scene);
  const clouds = ['☁️', '☁️', '☁️'].map((c, i) => {
    const d = el('div', { text: c, style: `position:absolute;top:${40 + i * 46}px;font-size:${52 - i * 8}px;` }, scene);
    d.dataset.x = 200 + i * 320;
    d.dataset.v = 18 + i * 9;
    return d;
  });

  // road
  el('div', { style: 'position:absolute;left:0;top:330px;width:960px;height:200px;background:#8d8daa;border-top:8px solid #6f6f8d;border-bottom:8px solid #6f6f8d;' }, scene);
  const dashes = el('div', {
    style: 'position:absolute;left:0;top:424px;width:960px;height:12px;' +
      'background:repeating-linear-gradient(90deg,#fff8ea 0 50px,transparent 50px 100px);',
  }, scene);
  let dashX = 0;

  // progress bars
  const wrap = el('div', { class: 'progress-wrap' }, scene);
  const rTrack = el('div', { class: 'progress-track' }, wrap);
  const rivalDot = el('div', { class: 'runner', text: '🤖', style: 'left:0%' }, rTrack);
  el('div', { class: 'flag', text: '🏁' }, rTrack);
  const pTrack = el('div', { class: 'progress-track' }, wrap);
  const playerDot = el('div', { class: 'runner', text: '🚙', style: 'left:0%' }, pTrack);
  el('div', { class: 'flag', text: '🏁' }, pTrack);

  // racers
  const rival = el('div', { style: 'position:absolute;top:300px;z-index:6;text-align:center;transition:none;' }, scene);
  rival.innerHTML = `<div style="font-size:54px;line-height:.9">🤖</div>
    <svg width="120" height="40" viewBox="0 0 120 40">
      <rect x="6" y="2" width="108" height="20" rx="9" fill="#9aa3b2" stroke="#3b3354" stroke-width="4"/>
      <circle cx="32" cy="28" r="11" fill="#3b3354"/><circle cx="88" cy="28" r="11" fill="#3b3354"/>
    </svg>`;
  const player = el('div', { style: 'position:absolute;top:392px;z-index:7;' }, scene);
  player.innerHTML = roverSVG({ wheels: true, engine: true, body: true, battery: true }, { width: 190, ghost: false });

  // countdown then go
  const msg = el('div', { class: 'race-msg', text: '3' }, scene);
  ctx.say('Get ready to race Sprocket the robot! Tap the stars to go fast!');
  ['3', '2', '1', 'GO!'].forEach((t, i) => later(() => {
    msg.textContent = t;
    if (t === 'GO!') {
      ctx.sfx.ding();
      later(() => msg.remove(), 600);
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
      later(spawnStar, 900);
    } else {
      ctx.sfx.pop();
    }
  }, 700 * (i + 1)));

  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    boost *= Math.exp(-2.2 * dt);
    let rivalSpeed = RIVAL_BASE * (1 + Math.sin(now / 700) * 0.06);
    if (rivalP - playerP > 8) rivalSpeed *= 0.8; // kindness: don't run away with it
    if (playerP - rivalP > 18) rivalSpeed *= 1.1;

    playerP += (PLAYER_BASE + boost) * dt;
    rivalP += rivalSpeed * dt;

    // draw
    playerDot.style.left = `${Math.min(playerP, FINISH)}%`;
    rivalDot.style.left = `${Math.min(rivalP, FINISH)}%`;
    // player sits left; the rival drifts ahead/behind by the progress gap
    player.style.left = '110px';
    const rivalX = Math.max(40, Math.min(740, 240 + (rivalP - playerP) * 14));
    rival.style.left = `${rivalX}px`;
    player.style.transform = `translateY(${Math.sin(now / 90) * 2}px)`;
    rival.style.transform = `translateY(${Math.sin(now / 110) * 2}px)`;
    dashX -= (PLAYER_BASE + boost) * dt * 28;
    dashes.style.backgroundPosition = `${dashX}px 0`;
    for (const c of clouds) {
      let x = parseFloat(c.dataset.x) - parseFloat(c.dataset.v) * dt;
      if (x < -90) x = STAGE_W + 60;
      c.dataset.x = x;
      c.style.left = `${x}px`;
    }

    if (playerP >= FINISH || rivalP >= FINISH) return finish(playerP >= rivalP);
    raf = requestAnimationFrame(loop);
  }

  function spawnStar() {
    if (!running || finished) return;
    const x = 240 + Math.random() * 520;
    const y = 180 + Math.random() * 180;
    const star = el('button', { class: 'tap-star', text: '⭐' }, scene);
    star.style.left = `${x}px`;
    star.style.top = `${y}px`;
    const die = setTimeout(() => star.remove(), 2400);
    timers.push(die);
    star.addEventListener('pointerdown', () => {
      clearTimeout(die);
      star.remove();
      boost = Math.min(boost + 9, 16);
      ctx.sfx.boost();
      floatNote('ZOOM!', x - 20, y - 10, scene);
      confetti(14, x + 30, y + 30);
    });
    later(spawnStar, 1000 + Math.random() * 800);
  }

  function finish(won) {
    finished = true;
    running = false;
    cancelAnimationFrame(raf);
    document.querySelectorAll('.tap-star').forEach(s => s.remove());

    if (won) {
      ctx.state.wins += 1;
      ctx.save();
      ctx.sfx.fanfare();
      confetti(160);
      later(() => confetti(120, 300, 200), 600);
      later(() => confetti(120, 660, 200), 1200);
      showEnd(true);
    } else {
      ctx.sfx.sad();
      showEnd(false);
    }
  }

  function showEnd(won) {
    const end = el('div', { class: 'win-screen', style: 'background:rgba(33,24,66,.55);z-index:30;' }, scene);
    el('div', { class: 'trophy', text: won ? '🏆' : '💨' }, end);
    el('div', { class: 'reward-text', text: won ? 'YOU WIN!' : 'So close!' }, end);
    el('div', { class: 'reward-sub', text: won ? `Races won: ${ctx.state.wins} 🌟` : 'Sprocket got lucky. Tap MORE stars!' }, end);
    ctx.say(won ? 'You win! What a super rover!' : 'So close! Tap more stars next time!');
    const again = el('button', { class: 'big-btn green pulse', text: won ? '🏁 Race again!' : '▶ Try again!', style: 'margin-top:10px;' }, end);
    again.addEventListener('click', () => { ctx.sfx.tap(); ctx.go('race'); });
    const home = el('button', { class: 'big-btn', text: '🏠 Garage', style: 'font-size:22px;padding:10px 26px;margin-top:6px;' }, end);
    home.addEventListener('click', () => { ctx.sfx.tap(); ctx.go('garage'); });
  }

  return {
    destroy() {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    },
  };
}
