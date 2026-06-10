// Game progress, persisted so kids can pick up where they left off.

const KEY = 'gadget-grove-v1';

export const PARTS = {
  wheels:  { name: 'Wheels',  emoji: '🛞', station: 'gears',   stationName: 'Gear Works'  },
  engine:  { name: 'Engine',  emoji: '⚙️', station: 'magnet',  stationName: 'Magnet Lab'  },
  body:    { name: 'Body',    emoji: '🚙', station: 'ramp',    stationName: 'Ramp Room'   },
  battery: { name: 'Battery', emoji: '🔋', station: 'circuit', stationName: 'Power Lab'   },
};

const defaults = () => ({
  parts: { wheels: false, engine: false, body: false, battery: false },
  built: false,
  wins: 0,
  sound: true,
});

export let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...defaults(), ...JSON.parse(raw), parts: { ...defaults().parts, ...JSON.parse(raw).parts } };
  } catch { /* fresh start */ }
  return defaults();
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode etc. */ }
}

export function partsCollected() {
  return Object.values(state.parts).filter(Boolean).length;
}

export function allPartsCollected() {
  return partsCollected() === Object.keys(PARTS).length;
}

export function resetProgress() {
  const sound = state.sound;
  state = { ...defaults(), sound, wins: state.wins };
  save();
}
