// Inline SVG art: the rover (drawn per collected parts) and a gear generator.

// Gear outline path: outer radius r, with `teeth` square-ish teeth.
export function gearPath(r, teeth) {
  const inner = r * 0.78;
  const step = (Math.PI * 2) / teeth;
  const half = step / 2;
  const lip = step * 0.16; // tooth shoulder width
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pts = [
      [inner, a],
      [inner, a + half - lip * 1.4],
      [r, a + half - lip * 0.4],
      [r, a + half + lip * 0.4],
      [inner, a + half + lip * 1.4],
      [inner, a + step],
    ];
    for (const [rad, ang] of pts) {
      const x = (Math.cos(ang) * rad).toFixed(1);
      const y = (Math.sin(ang) * rad).toFixed(1);
      d += (d ? 'L' : 'M') + x + ',' + y;
    }
  }
  return d + 'Z';
}

export function gearSVG(r, teeth, color, { id = '', extra = '' } = {}) {
  const s = r * 2 + 8;
  return `<svg ${id ? `id="${id}"` : ''} width="${s}" height="${s}" viewBox="${-s / 2} ${-s / 2} ${s} ${s}" style="overflow:visible" ${extra}>
    <g class="gear-rotor">
      <path d="${gearPath(r, teeth)}" fill="${color}" stroke="#3b3354" stroke-width="4"/>
      <circle r="${r * 0.32}" fill="#fff8ea" stroke="#3b3354" stroke-width="4"/>
      <circle r="${r * 0.1}" fill="#3b3354"/>
    </g>
  </svg>`;
}

// The rover, 330x190 viewBox. Pass which parts to show; missing parts render
// as dashed "ghost" outlines so kids can see what's still needed.
export function roverSVG(parts, { width = 330, ghost = true } = {}) {
  const has = (p) => parts[p];
  const g = (inner) => ghost
    ? `<g opacity="0.45" stroke="#3b3354" stroke-width="3" stroke-dasharray="8 7" fill="#ffffff55">${inner}</g>`
    : '';

  const wheels = has('wheels') ? `
    <g stroke="#3b3354" stroke-width="5">
      <circle cx="80" cy="150" r="32" fill="#3b3354"/>
      <circle cx="80" cy="150" r="18" fill="#ffd23f"/>
      <circle cx="80" cy="150" r="6" fill="#3b3354"/>
      <circle cx="250" cy="150" r="32" fill="#3b3354"/>
      <circle cx="250" cy="150" r="18" fill="#ffd23f"/>
      <circle cx="250" cy="150" r="6" fill="#3b3354"/>
    </g>`
    : g(`<circle cx="80" cy="150" r="32"/><circle cx="250" cy="150" r="32"/>`);

  const body = has('body') ? `
    <g stroke="#3b3354" stroke-width="5">
      <path d="M30 130 Q30 90 70 88 L110 86 Q130 46 175 44 L215 44 Q255 46 270 88 L300 92 Q310 96 308 130 Z" fill="#ff7b54"/>
      <path d="M135 84 Q150 58 178 56 L208 56 Q232 58 242 84 Z" fill="#aee9ff"/>
    </g>`
    : g(`<path d="M30 130 Q30 90 70 88 L110 86 Q130 46 175 44 L215 44 Q255 46 270 88 L300 92 Q310 96 308 130 Z"/>`);

  const engine = has('engine') ? `
    <g stroke="#3b3354" stroke-width="4">
      <rect x="42" y="96" width="52" height="34" rx="6" fill="#9aa3b2"/>
      <rect x="50" y="86" width="8" height="12" fill="#9aa3b2"/>
      <rect x="66" y="86" width="8" height="12" fill="#9aa3b2"/>
      <rect x="82" y="86" width="8" height="12" fill="#9aa3b2"/>
    </g>`
    : g(`<rect x="42" y="96" width="52" height="34" rx="6"/>`);

  const battery = has('battery') ? `
    <g stroke="#3b3354" stroke-width="4">
      <rect x="226" y="98" width="56" height="32" rx="6" fill="#8fdc6a"/>
      <rect x="282" y="106" width="8" height="16" fill="#3b3354"/>
      <text x="254" y="122" font-size="22" font-weight="bold" text-anchor="middle" fill="#3b3354" stroke="none">+</text>
    </g>`
    : g(`<rect x="226" y="98" width="56" height="32" rx="6"/>`);

  // chassis is always there — it's the thing we bolt parts onto
  const chassis = `
    <rect x="36" y="126" width="262" height="22" rx="10" fill="#7a7295" stroke="#3b3354" stroke-width="5"/>`;

  return `<svg width="${width}" viewBox="0 0 330 190" style="overflow:visible">
    ${body}${chassis}${engine}${battery}${wheels}
  </svg>`;
}
