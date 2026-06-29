// Bokeh Drift — soft glowing orbs floating on a gradient, additive blend.
// Deterministic orbital motion -> seamless loop, resolution-independent.

import { rng, TAU } from '../util.js';

let cache = { count: 0, seed: -1, pts: null };

function field(count, seed) {
  if (cache.count === count && cache.seed === seed) return cache.pts;
  const r = rng(seed * 40503 + count);
  const pts = [];
  for (let i = 0; i < count; i++) {
    pts.push({
      x: r(), y: r(),
      orbit: 0.02 + r() * 0.08,
      ang: r() * TAU,
      spd: 1 + Math.floor(r() * 2),
      size: 0.04 + r() * 0.13,        // fraction of min(w,h)
      cidx: r(),                       // palette position
      glow: 0.4 + r() * 0.6,
    });
  }
  cache = { count, seed, pts };
  return pts;
}

export default {
  id: 'drift',
  name: 'Bokeh Drift',
  category: 'Particles',
  desc: 'Floating soft light orbs',
  kind: 'canvas2d',
  thumb: 'radial-gradient(circle at 30% 40%,#ff5c8a88,transparent 40%),radial-gradient(circle at 70% 60%,#6d5efc99,#0a0e1a)',
  params: [
    { type: 'color', key: 'bgTop', label: 'BG top', default: '#1a1033' },
    { type: 'color', key: 'bgBottom', label: 'BG bottom', default: '#06080f' },
    { type: 'palette', key: 'palette', label: 'Orb palette',
      default: ['#6d5efc', '#00d4ff', '#ff5c8a', '#ffd16b'] },
    { type: 'range', key: 'count', label: 'Orbs', min: 5, max: 60, step: 1, default: 22 },
    { type: 'range', key: 'sizeMul', label: 'Size', min: 0.4, max: 2.2, step: 0.05, default: 1 },
    { type: 'range', key: 'brightness', label: 'Brightness', min: 0.2, max: 1.2, step: 0.02, default: 0.7 },
  ],
  draw(ctx, { width: w, height: h, phase, params }) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, params.bgTop);
    g.addColorStop(1, params.bgBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const count = Math.round(params.count);
    const pts = field(count, 13);
    const pal = params.palette || ['#ffffff'];
    const minDim = Math.min(w, h);

    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < count; i++) {
      const p = pts[i];
      const a = p.ang + TAU * phase * p.spd;
      const x = (p.x + p.orbit * Math.cos(a)) * w;
      const y = (p.y + p.orbit * Math.sin(a * 1.2)) * h;
      const rad = p.size * params.sizeMul * minDim;
      const color = pal[Math.floor(p.cidx * pal.length) % pal.length];
      const rg = ctx.createRadialGradient(x, y, 0, x, y, rad);
      rg.addColorStop(0, hexA(color, p.glow * params.brightness));
      rg.addColorStop(1, hexA(color, 0));
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, TAU);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  },
};

function hexA(hex, a) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
