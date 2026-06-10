// Shared helpers: DOM, stage scaling, dragging, confetti.

export const $ = (sel, root = document) => root.querySelector(sel);

export function el(tag, attrs = {}, parent = null) {
  const isSvg = ['svg', 'g', 'path', 'circle', 'rect', 'line', 'text', 'polygon', 'ellipse', 'defs', 'linearGradient', 'stop'].includes(tag);
  const node = isSvg
    ? document.createElementNS('http://www.w3.org/2000/svg', tag)
    : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'text') node.textContent = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k === 'style') node.style.cssText = v;
    else node.setAttribute(k, v);
  }
  if (parent) parent.appendChild(node);
  return node;
}

// ---- Stage scaling ----
export const STAGE_W = 960, STAGE_H = 600;
let scale = 1;

export function fitStage() {
  const stage = $('#stage');
  scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
export const getScale = () => scale;

// ---- Dragging (pointer events, scale-aware) ----
// onDrop(el) should return true if accepted; otherwise el flies home.
export function makeDraggable(node, { onDrop, onPick } = {}) {
  let sx = 0, sy = 0, ox = 0, oy = 0, dragging = false;
  node.style.touchAction = 'none';

  const home = () => ({ x: parseFloat(node.dataset.hx || 0), y: parseFloat(node.dataset.hy || 0) });
  const setPos = (x, y) => { node.style.transform = `translate(${x}px, ${y}px)`; node.dataset.x = x; node.dataset.y = y; };

  node.addEventListener('pointerdown', (e) => {
    if (node.dataset.locked) return;
    dragging = true;
    node.setPointerCapture(e.pointerId);
    node.classList.add('dragging');
    sx = e.clientX; sy = e.clientY;
    ox = parseFloat(node.dataset.x || 0); oy = parseFloat(node.dataset.y || 0);
    if (!('hx' in node.dataset)) { node.dataset.hx = ox; node.dataset.hy = oy; }
    onPick?.(node);
    e.preventDefault();
  });
  node.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    setPos(ox + (e.clientX - sx) / scale, oy + (e.clientY - sy) / scale);
  });
  node.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    node.classList.remove('dragging');
    const accepted = onDrop?.(node);
    if (!accepted) {
      const h = home();
      node.classList.add('shake');
      setTimeout(() => node.classList.remove('shake'), 460);
      node.style.transition = 'transform .3s ease';
      setPos(h.x, h.y);
      setTimeout(() => { node.style.transition = ''; }, 320);
    }
  });
  node.addEventListener('pointercancel', () => {
    dragging = false;
    node.classList.remove('dragging');
    const h = home();
    setPos(h.x, h.y);
  });
}

// Position an absolutely-placed node via the same transform the drag helper uses.
export function placeAt(node, x, y) {
  node.style.position = 'absolute';
  node.style.left = '0';
  node.style.top = '0';
  node.dataset.x = x;
  node.dataset.y = y;
  node.style.transform = `translate(${x}px, ${y}px)`;
}

export function centerOf(node) {
  const r = node.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
export function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

// ---- Confetti on the fx canvas ----
const COLORS = ['#ffd23f', '#ff7b54', '#4ecdc4', '#b07cff', '#8fdc6a', '#ff5d8f'];
let particles = [], fxRunning = false;

export function confetti(n = 90, x = STAGE_W / 2, y = STAGE_H / 3) {
  for (let i = 0; i < n; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 14,
      vy: -Math.random() * 12 - 3,
      r: Math.random() * 7 + 4,
      c: COLORS[(Math.random() * COLORS.length) | 0],
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      life: 1,
    });
  }
  if (!fxRunning) runFx();
}

function runFx() {
  fxRunning = true;
  const cv = $('#fx');
  cv.width = STAGE_W; cv.height = STAGE_H;
  const ctx = cv.getContext('2d');
  (function tick() {
    ctx.clearRect(0, 0, STAGE_W, STAGE_H);
    particles = particles.filter(p => p.life > 0 && p.y < STAGE_H + 30);
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.35; p.rot += p.vr; p.life -= 0.008;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
      ctx.restore();
    }
    if (particles.length) requestAnimationFrame(tick);
    else { fxRunning = false; ctx.clearRect(0, 0, STAGE_W, STAGE_H); }
  })();
}

// Floating "+1!"-style note
export function floatNote(text, x, y, parent) {
  const n = el('div', { class: 'float-note', text }, parent);
  n.style.left = `${x}px`;
  n.style.top = `${y}px`;
  setTimeout(() => n.remove(), 1000);
}
