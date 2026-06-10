// Power Lab — fix the broken circuit so the bulb lights up.
// Science idea: electricity needs a complete loop, and only some
// materials (like metal wire) let it through.

import { el, placeAt, makeDraggable, centerOf, dist, confetti, getScale } from '../util.js';

const WIRE_Y = 170;   // top wire run
const BOT_Y = 430;    // bottom wire run

// Gaps live on the top wire. Tray lists what's on the workbench;
// only conductors complete the circuit.
const ROUNDS = [
  { gaps: [[400, 500]], tray: [wirePiece()] },
  { gaps: [[330, 430], [560, 660]], tray: [wirePiece(), leafPiece(), wirePiece()] },
  { gaps: [[420, 520]], tray: [leafPiece(), ribbonPiece(), wirePiece()] },
];

function wirePiece() {
  return {
    conductor: true,
    html: `<svg width="104" height="40" viewBox="0 0 104 40" style="overflow:visible">
      <rect x="2" y="11" width="100" height="18" rx="9" fill="#e08b3c" stroke="#3b3354" stroke-width="4"/>
      <rect x="0" y="6" width="14" height="28" rx="4" fill="#9aa3b2" stroke="#3b3354" stroke-width="3"/>
      <rect x="90" y="6" width="14" height="28" rx="4" fill="#9aa3b2" stroke="#3b3354" stroke-width="3"/>
    </svg>`,
  };
}
function leafPiece()   { return { conductor: false, html: '<div style="font-size:62px;line-height:1">🍃</div>' }; }
function ribbonPiece() { return { conductor: false, html: '<div style="font-size:62px;line-height:1">🎀</div>' }; }

export function circuitGame(root, ctx) {
  let round = 0;

  const scene = el('div', { class: 'game-scene' }, root);
  el('div', { class: 'prompt-bar', text: '💡 Fix the wire — make the bulb shine!' }, scene);
  const dots = el('div', { class: 'round-dots' }, scene);
  ROUNDS.forEach(() => el('span', {}, dots));

  const svg = el('svg', {
    width: 960, height: 600, viewBox: '0 0 960 600',
    style: 'position:absolute;inset:0;',
  }, scene);
  const board = el('div', { style: 'position:absolute;inset:0;' }, scene);
  const tray = el('div', { class: 'tray' }, scene);

  ctx.say('Oh no, the wire is broken! Drag a piece to fix it.');
  startRound();

  function startRound() {
    svg.innerHTML = '';
    board.innerHTML = '';
    tray.innerHTML = '';
    const spec = ROUNDS[round];
    let open = spec.gaps.length;

    drawBoard(spec.gaps);
    const bulb = drawBulb(false);

    const gapTargets = spec.gaps.map(([a, b]) => {
      const g = el('div', {
        class: 'slot-glow',
        style: `position:absolute;left:${a}px;top:${WIRE_Y - 22}px;width:${b - a}px;height:44px;border:5px dashed #3b3354;border-radius:14px;background:#ffffff66;`,
      }, board);
      return { node: g, filled: false, x: (a + b) / 2 };
    });

    const order = [...spec.tray].sort(() => Math.random() - 0.5);
    order.forEach((piece) => {
      const item = el('div', { class: 'drag-item', html: piece.html }, tray);
      makeDraggable(item, {
        onPick: () => ctx.sfx.tap(),
        onDrop: (node) => {
          const target = gapTargets.find(t => !t.filled && dist(centerOf(node), centerOf(t.node)) < 95 * getScale());
          if (!target) return false;
          if (!piece.conductor) {
            ctx.sfx.buzz();
            ctx.say('That can not carry electricity! Try the metal wire.');
            return false;
          }
          // snap in: solid wire replaces the gap
          target.filled = true;
          target.node.remove();
          node.remove();
          el('rect', {
            x: target.x - 56, y: WIRE_Y - 11, width: 112, height: 22, rx: 9,
            fill: '#e08b3c', stroke: '#3b3354', 'stroke-width': 4,
          }, svg);
          ctx.sfx.click();
          open--;
          if (open === 0) lightUp(bulb);
          return true;
        },
      });
    });
  }

  function lightUp(bulb) {
    bulb.glass.setAttribute('fill', '#ffe34d');
    bulb.group.classList.add('bulb-on');
    bulb.rays.setAttribute('opacity', '1');
    ctx.sfx.ding();
    confetti(60, 790, 230);
    ctx.say('It lights up! Great fixing!');
    dots.children[round].classList.add('done');
    setTimeout(() => {
      round++;
      if (round < ROUNDS.length) {
        ctx.sfx.pop();
        startRound();
      } else {
        ctx.reward('battery');
      }
    }, 1500);
  }

  function drawBoard(gaps) {
    // battery
    const bg = el('g', {}, svg);
    bg.innerHTML = `
      <rect x="90" y="250" width="130" height="110" rx="14" fill="#8fdc6a" stroke="#3b3354" stroke-width="5"/>
      <rect x="125" y="232" width="26" height="18" fill="#9aa3b2" stroke="#3b3354" stroke-width="4"/>
      <rect x="172" y="232" width="26" height="18" fill="#9aa3b2" stroke="#3b3354" stroke-width="4"/>
      <text x="138" y="225" font-size="26" font-weight="bold" text-anchor="middle" fill="#3b3354">+</text>
      <text x="185" y="225" font-size="30" font-weight="bold" text-anchor="middle" fill="#3b3354">−</text>
      <text x="155" y="318" font-size="30" font-weight="bold" text-anchor="middle" fill="#3b3354">⚡</text>`;

    // wire runs (top wire drawn around the gaps)
    const wire = (d) => el('path', { d, fill: 'none', stroke: '#e08b3c', 'stroke-width': 18, 'stroke-linecap': 'round' }, svg);
    const wireEdge = (d) => el('path', { d, fill: 'none', stroke: '#3b3354', 'stroke-width': 26, 'stroke-linecap': 'round' }, svg);

    const segs = [];
    let cursor = 240; // start after rising from the battery + terminal
    for (const [a, b] of gaps) { segs.push([cursor, a]); cursor = b; }
    segs.push([cursor, 800]);

    const topPaths = [
      `M138 232 L138 ${WIRE_Y} L${segs[0][0]} ${WIRE_Y}`,                          // up from +
      ...segs.map(([a, b]) => `M${a} ${WIRE_Y} L${b} ${WIRE_Y}`),
      `M800 ${WIRE_Y} L800 208`,                                                    // down to bulb tip
      `M185 250 L185 ${BOT_Y} L800 ${BOT_Y} L800 330`,                              // return run to bulb base
    ];
    for (const d of topPaths) wireEdge(d);
    for (const d of topPaths) wire(d);
  }

  function drawBulb(on) {
    const group = el('g', {}, svg);
    const rays = el('g', { opacity: on ? 1 : 0 }, group);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      el('line', {
        x1: 800 + Math.cos(a) * 70, y1: 250 + Math.sin(a) * 70,
        x2: 800 + Math.cos(a) * 95, y2: 250 + Math.sin(a) * 95,
        stroke: '#ffd23f', 'stroke-width': 9, 'stroke-linecap': 'round',
      }, rays);
    }
    const glass = el('circle', { cx: 800, cy: 250, r: 52, fill: '#dfeefc', stroke: '#3b3354', 'stroke-width': 5 }, group);
    el('path', { d: 'M785 262 L795 240 L805 262 L815 240', fill: 'none', stroke: '#9aa3b2', 'stroke-width': 4 }, group);
    el('rect', { x: 778, y: 296, width: 44, height: 34, rx: 6, fill: '#9aa3b2', stroke: '#3b3354', 'stroke-width': 4 }, group);
    el('line', { x1: 780, y1: 308, x2: 820, y2: 308, stroke: '#3b3354', 'stroke-width': 3 }, group);
    el('line', { x1: 780, y1: 318, x2: 820, y2: 318, stroke: '#3b3354', 'stroke-width': 3 }, group);
    return { group, glass, rays };
  }
}
