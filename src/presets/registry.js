// Central preset registry. Add a preset by importing it and listing it here.
import aurora from './aurora.js';
import mesh from './meshGradient.js';
import plasma from './plasma.js';
import topo from './topographic.js';
import network from './network.js';
import drift from './drift.js';

export const PRESETS = [aurora, mesh, plasma, network, drift, topo];

export const byId = (id) => PRESETS.find((p) => p.id === id) || PRESETS[0];

/** Build a fresh params object from a preset's schema defaults. */
export function defaultsFor(preset) {
  const out = {};
  for (const f of preset.params) {
    out[f.key] = Array.isArray(f.default) ? f.default.slice() : f.default;
  }
  return out;
}

/** Categories in display order, with their presets. */
export function categories() {
  const order = ['Gradient', 'Fluid', 'Particles', 'Geometric'];
  const map = new Map();
  for (const p of PRESETS) {
    if (!map.has(p.category)) map.set(p.category, []);
    map.get(p.category).push(p);
  }
  return [...map.keys()]
    .sort((a, b) => order.indexOf(a) - order.indexOf(b))
    .map((cat) => ({ cat, items: map.get(cat) }));
}
