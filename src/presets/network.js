// Particle Network — drifting dots connected by proximity lines.
// Positions are a deterministic function of `phase` (orbital motion), so the
// animation loops seamlessly and exports identically at any resolution.

import { rng, hexToRgb, TAU } from '../util.js';

let cache = { count: 0, seed: -1, pts: null };

function field(count, seed) {
  if (cache.count === count && cache.seed === seed) return cache.pts;
  const r = rng(seed * 2654435761 + count);
  const pts = [];
  for (let i = 0; i < count; i++) {
    pts.push({
      x: 0.05 + r() * 0.9,
      y: 0.05 + r() * 0.9,
      orbit: 0.01 + r() * 0.05,
      ang: r() * TAU,
      spd: 1 + Math.floor(r() * 2),     // integer cycles -> seamless loop
      r: 1.1 + r() * 2.2,
    });
  }
  cache = { count, seed, pts };
  return pts;
}

export default {
  id: 'network',
  name: 'Particle Network',
  category: 'Particles',
  desc: 'Connected drifting dots',
  kind: 'canvas2d',
  thumb: 'radial-gradient(circle at 50% 50%,#0b1026,#000),repeating-radial-gradient(circle,#6d5efc 0 1px,transparent 1px 14px)',
  params: [
    { type: 'color', key: 'bg', label: 'Background', default: '#0a0e1a' },
    { type: 'color', key: 'dot', label: 'Dots', default: '#8b7dff' },
    { type: 'color', key: 'line', label: 'Lines', default: '#00d4ff' },
    { type: 'range', key: 'count', label: 'Particles', min: 20, max: 220, step: 1, default: 90 },
    { type: 'range', key: 'linkDist', label: 'Link distance', min: 0.05, max: 0.3, step: 0.005, default: 0.14 },
    { type: 'range', key: 'linkOpacity', label: 'Link opacity', min: 0, max: 1, step: 0.01, default: 0.5 },
    { type: 'range', key: 'dotSize', label: 'Dot size', min: 0.3, max: 3, step: 0.1, default: 1 },
  ],
  draw(ctx, { width: w, height: h, phase, params }) {
    ctx.fillStyle = params.bg;
    ctx.fillRect(0, 0, w, h);

    const count = Math.round(params.count);
    const pts = field(count, 7);
    const scale = w / 1920;
    const pos = new Array(count);
    for (let i = 0; i < count; i++) {
      const p = pts[i];
      const a = p.ang + TAU * phase * p.spd;
      pos[i] = {
        x: (p.x + p.orbit * Math.cos(a)) * w,
        y: (p.y + p.orbit * Math.sin(a * 1.1)) * h,
        r: p.r,
      };
    }

    // Lines
    const maxD = params.linkDist * Math.min(w, h);
    const lc = hexToRgb(params.line);
    const lcss = `${Math.round(lc[0] * 255)},${Math.round(lc[1] * 255)},${Math.round(lc[2] * 255)}`;
    ctx.lineWidth = Math.max(0.6, scale * 1.1);
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const dx = pos[i].x - pos[j].x, dy = pos[i].y - pos[j].y;
        const d = Math.hypot(dx, dy);
        if (d < maxD) {
          ctx.strokeStyle = `rgba(${lcss},${(1 - d / maxD) * params.linkOpacity})`;
          ctx.beginPath();
          ctx.moveTo(pos[i].x, pos[i].y);
          ctx.lineTo(pos[j].x, pos[j].y);
          ctx.stroke();
        }
      }
    }

    // Dots
    ctx.fillStyle = params.dot;
    for (let i = 0; i < count; i++) {
      ctx.beginPath();
      ctx.arc(pos[i].x, pos[i].y, Math.max(0.5, pos[i].r * scale * params.dotSize), 0, TAU);
      ctx.fill();
    }
  },
};
