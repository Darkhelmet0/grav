// Magnet Lab — tap the things a magnet can pick up.
// Science idea: magnets attract some metals (iron & steel) but not wood,
// rubber, cloth or plastic.

import { el, placeAt, confetti, floatNote } from '../util.js';

const MAGNET_X = 480, MAGNET_Y = 130;

// Each round: items in the junk pile. metal: true sticks to the magnet.
const ROUNDS = [
  [
    { emoji: '🔩', metal: true },  { emoji: '🦆', metal: false },
    { emoji: '📎', metal: true },  { emoji: '⚽', metal: false },
  ],
  [
    { emoji: '🔑', metal: true },  { emoji: '🍃', metal: false },
    { emoji: '🥄', metal: true },  { emoji: '🧸', metal: false },
    { emoji: '🔧', metal: true },
  ],
  [
    { emoji: '🎈', metal: false }, { emoji: '🥫', metal: true },
    { emoji: '🧦', metal: false }, { emoji: '⚙️', metal: true, prize: true },
  ],
];

const SPOTS = [
  [200, 360], [430, 420], [660, 370], [310, 470], [560, 480],
];

export function magnetGame(root, ctx) {
  let round = 0;
  let remaining = 0;

  const scene = el('div', { class: 'game-scene' }, root);
  el('div', { class: 'prompt-bar', text: '🧲 Tap what sticks to the magnet!' }, scene);
  const dots = el('div', { class: 'round-dots' }, scene);
  ROUNDS.forEach(() => el('span', {}, dots));

  // crane + hanging magnet
  el('div', {
    style: `position:absolute;left:${MAGNET_X - 2}px;top:0;width:5px;height:${MAGNET_Y - 40}px;background:#3b3354;`,
  }, scene);
  const magnet = el('div', {
    text: '🧲',
    style: `position:absolute;left:${MAGNET_X - 45}px;top:${MAGNET_Y - 45}px;font-size:90px;line-height:1;filter:drop-shadow(0 5px 4px rgba(59,51,84,.3));transition:transform .15s;`,
  }, scene);

  const pile = el('div', { style: 'position:absolute;inset:0;' }, scene);

  ctx.say('Tap the things that stick to the magnet!');
  startRound();

  function startRound() {
    pile.innerHTML = '';
    const items = ROUNDS[round];
    remaining = items.filter(i => i.metal).length;
    const spots = [...SPOTS].sort(() => Math.random() - 0.5);

    items.forEach((item, i) => {
      const [x, y] = spots[i];
      const b = el('button', { class: 'junk-item', text: item.emoji }, pile);
      placeAt(b, x, y);
      if (item.prize) b.style.fontSize = '76px';

      b.addEventListener('click', () => {
        if (b.dataset.used) return;
        if (item.metal) {
          b.dataset.used = '1';
          ctx.sfx.click();
          // fly up to the magnet and stick
          b.style.transition = 'transform .55s cubic-bezier(.3,.9,.45,1)';
          b.style.transform = `translate(${MAGNET_X - 32}px, ${MAGNET_Y + 8}px) scale(.7)`;
          b.style.zIndex = 9;
          magnet.style.transform = 'translateY(8px)';
          setTimeout(() => {
            magnet.style.transform = '';
            ctx.sfx.pop();
            floatNote(item.prize ? 'THE ENGINE!' : 'CLICK!', MAGNET_X - 60, MAGNET_Y + 60, scene);
            b.style.opacity = '0';
            remaining--;
            if (remaining === 0) roundDone();
          }, 560);
        } else {
          // not magnetic — wobble, stay put
          ctx.sfx.buzz();
          b.classList.remove('nope');
          void b.offsetWidth; // restart the shake animation
          b.classList.add('nope');
          ctx.say('No — the magnet only picks up iron and steel!');
        }
      });
    });
  }

  function roundDone() {
    dots.children[round].classList.add('done');
    ctx.sfx.ding();
    confetti(50, MAGNET_X, MAGNET_Y + 40);
    setTimeout(() => {
      round++;
      if (round < ROUNDS.length) startRound();
      else ctx.reward('engine');
    }, 900);
  }
}
