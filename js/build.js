// Build screen — drag each found part onto the rover.

import { el, placeAt, makeDraggable, centerOf, dist, confetti, getScale } from './util.js';
import { roverSVG } from './art.js';
import { PARTS } from './state.js';

// Where each part bolts on, in the rover's 330x190 viewBox.
const ANCHORS = {
  wheels:  [[80, 150], [250, 150]],
  engine:  [[68, 110]],
  battery: [[254, 114]],
  body:    [[170, 82]],
};

const BENCH = { x: 240, y: 130, w: 480 };
const K = BENCH.w / 330; // viewBox → stage scale

export function buildScreen(root, ctx) {
  const placed = { wheels: false, engine: false, body: false, battery: false };

  const scene = el('div', { class: 'game-scene' }, root);
  el('div', { class: 'prompt-bar', text: '🔧 Drag every part onto your rover!' }, scene);

  const bench = el('div', { class: 'build-bench' }, scene);
  bench.style.left = `${BENCH.x}px`;
  bench.style.top = `${BENCH.y}px`;
  bench.style.transform = 'none';

  // invisible markers used as drop targets, in stage coordinates
  const markers = {};
  for (const [part, points] of Object.entries(ANCHORS)) {
    markers[part] = points.map(([ax, ay]) => {
      const m = el('div', { style: 'position:absolute;width:2px;height:2px;' }, scene);
      placeAt(m, BENCH.x + ax * K, BENCH.y + ay * K);
      return m;
    });
  }

  const tray = el('div', { class: 'tray' }, scene);
  render();

  for (const [partId, p] of Object.entries(PARTS)) {
    const chip = el('div', {
      class: 'drag-item',
      html: `<div style="font-size:60px;line-height:1;text-align:center">${p.emoji}</div>
             <div style="font-size:17px;font-weight:bold;text-align:center">${p.name}</div>`,
      style: 'background:#fff;border:4px solid #3b3354;border-radius:18px;padding:8px 14px;box-shadow:0 4px 0 rgba(59,51,84,.22);',
    }, tray);
    makeDraggable(chip, {
      onPick: () => ctx.sfx.tap(),
      onDrop: (node) => {
        const hit = markers[partId].some(m => dist(centerOf(node), centerOf(m)) < 110 * getScale());
        if (!hit) {
          // dropped on the rover but in the wrong place? gentle buzz
          if (dist(centerOf(node), centerOf(bench)) < 320 * getScale()) ctx.sfx.buzz();
          return false;
        }
        placed[partId] = true;
        node.remove();
        ctx.sfx.pop();
        confetti(35, BENCH.x + ANCHORS[partId][0][0] * K, BENCH.y + ANCHORS[partId][0][1] * K);
        render();
        if (Object.values(placed).every(Boolean)) done();
        return true;
      },
    });
  }

  ctx.say('Drag every part onto your rover!');

  function render() {
    bench.innerHTML = roverSVG(placed, { width: BENCH.w });
  }

  function done() {
    ctx.state.built = true;
    ctx.save();
    bench.style.animation = 'bob 0.8s ease-in-out 2';
    ctx.sfx.honk();
    setTimeout(() => ctx.sfx.fanfare(), 500);
    confetti(120);
    ctx.say('Your rover is built! Time to race!');
    const btn = el('button', {
      class: 'big-btn green pulse',
      text: '🏁  RACE!',
      style: 'position:absolute;left:50%;bottom:24px;transform:translateX(-50%);z-index:30;',
    }, scene);
    btn.addEventListener('click', () => { ctx.sfx.whoosh(); ctx.go('race'); });
  }
}
