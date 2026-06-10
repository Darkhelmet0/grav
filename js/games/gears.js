// Gear Works — drop the right-sized gear into the train so the wheel spins.
// Science idea: gears mesh, and a gear train carries the motor's spin along.

import { el, placeAt, makeDraggable, centerOf, dist, confetti, getScale } from '../util.js';
import { gearSVG } from '../art.js';

const SIZES = {
  S: { r: 42, teeth: 9,  color: '#4ecdc4' },
  M: { r: 62, teeth: 12, color: '#ffd23f' },
  L: { r: 82, teeth: 15, color: '#ff7b54' },
};

// '*' marks the missing gear the player must supply.
const ROUNDS = [
  ['M', '*M', 'M'],
  ['L', '*S', 'L'],
  ['S', 'M', '*L', 'M'],
];

export function gearsGame(root, ctx) {
  let round = 0;

  const scene = el('div', { class: 'game-scene' }, root);
  el('div', { class: 'prompt-bar', text: '🛞 Put in the missing gear to spin the wheel!' }, scene);
  const dots = el('div', { class: 'round-dots' }, scene);
  ROUNDS.forEach(() => el('span', {}, dots));

  const board = el('div', { style: 'position:absolute;inset:0;' }, scene);
  const tray = el('div', { class: 'tray' }, scene);

  ctx.say('Put in the missing gear to spin the wheel!');
  startRound();

  function startRound() {
    board.innerHTML = '';
    tray.innerHTML = '';
    const spec = ROUNDS[round];

    // lay the gear train out, meshing neighbours
    const y = 290;
    let x = 190;
    const slots = [];
    spec.forEach((code, i) => {
      const missing = code.startsWith('*');
      const size = SIZES[code.replace('*', '')];
      if (i > 0) {
        const prev = SIZES[spec[i - 1].replace('*', '')];
        x += (prev.r + size.r) * 0.9;
      }
      slots.push({ x, y, size, sizeKey: code.replace('*', ''), missing, dir: i % 2 ? 'rev' : '', node: null });
    });

    // labels: motor drives the first gear, the wheel hangs off the last
    addLabel(slots[0].x, y + 118, '⚡ MOTOR');
    addLabel(slots[slots.length - 1].x, y + 118, '🛞 WHEEL');

    for (const slot of slots) {
      if (slot.missing) {
        const hole = el('div', {
          class: 'slot-glow',
          style: `position:absolute;width:${slot.size.r * 2}px;height:${slot.size.r * 2}px;border:5px dashed #3b3354;border-radius:50%;background:#ffffff66;`,
        }, board);
        hole.style.left = `${slot.x - slot.size.r}px`;
        hole.style.top = `${slot.y - slot.size.r}px`;
        slot.hole = hole;
      } else {
        slot.node = addGear(board, slot);
      }
    }

    // tray: the answer plus two other sizes, shuffled
    const missingSlot = slots.find(s => s.missing);
    const options = ['S', 'M', 'L'].sort(() => Math.random() - 0.5);
    options.forEach((key) => {
      const size = SIZES[key];
      const item = el('div', { class: 'drag-item', html: gearSVG(size.r * 0.72, size.teeth, size.color) }, tray);
      makeDraggable(item, {
        onPick: () => ctx.sfx.tap(),
        onDrop: (node) => {
          const d = dist(centerOf(node), centerOf(missingSlot.hole));
          const near = d < 90 * getScale();
          if (!near || key !== missingSlot.sizeKey) {
            if (near) ctx.sfx.buzz(); // right spot, wrong size
            return false;
          }
          solve(node, missingSlot, slots);
          return true;
        },
      });
    });
  }

  function solve(dragNode, slot, slots) {
    dragNode.remove();
    slot.hole.remove();
    slot.node = addGear(board, slot);
    ctx.sfx.ding();
    confetti(50, slot.x, slot.y);

    // everything spins! speed scales with gear size, direction alternates
    for (const s of slots) {
      s.node.classList.add('spinning');
      if (s.dir) s.node.classList.add('rev');
      s.node.style.setProperty('--dur', `${(s.size.r / 30).toFixed(2)}s`);
    }
    dots.children[round].classList.add('done');

    setTimeout(() => {
      round++;
      if (round < ROUNDS.length) {
        ctx.sfx.pop();
        startRound();
      } else {
        ctx.reward('wheels');
      }
    }, 1800);
  }

  function addGear(parent, slot) {
    const g = el('div', { html: gearSVG(slot.size.r, slot.size.teeth, slot.size.color) }, parent);
    placeAt(g, slot.x - slot.size.r - 4, slot.y - slot.size.r - 4);
    return g;
  }

  function addLabel(x, y, text) {
    const l = el('div', {
      text,
      style: 'position:absolute;font-size:20px;font-weight:bold;background:#fff8ea;border:3px solid #3b3354;border-radius:999px;padding:3px 14px;box-shadow:0 3px 0 rgba(59,51,84,.22);white-space:nowrap;',
    }, board);
    // centre the pill on x once it has a width
    requestAnimationFrame(() => {
      l.style.left = `${x - l.offsetWidth / 2}px`;
      l.style.top = `${y}px`;
    });
  }
}
