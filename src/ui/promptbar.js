// Prompt → preset + parameters, entirely client-side (no API).
// Parses colors, texture/type, and mood/speed words and configures the
// generator accordingly. (Roadmap: swap this matcher for a Claude call that
// returns the same typed config — the rest of the app is unchanged.)
import { state, selectPreset, setParam, currentPreset } from '../state.js';
import { byId } from '../presets/registry.js';
import { rng, toast } from '../util.js';

const COLORS = {
  red: '#ff4d4d', crimson: '#dc2626', orange: '#ff7a1a', amber: '#ffb020',
  gold: '#ffd16b', yellow: '#ffe34d', lime: '#a3e635', green: '#22c55e',
  emerald: '#10b981', teal: '#14b8a6', cyan: '#00d4ff', sky: '#38bdf8',
  blue: '#3b82f6', indigo: '#6366f1', violet: '#8b5cf6', purple: '#a855f7',
  magenta: '#d946ef', pink: '#ff5c8a', rose: '#fb7185', white: '#f5f5f5',
  silver: '#cbd5e1', gray: '#94a3b8', grey: '#94a3b8', navy: '#0b1026',
  mint: '#6ee7b7', peach: '#ffb4a2', lavender: '#c4b5fd', coral: '#ff7a6b',
};

const TYPES = [
  { id: 'aurora', words: ['aurora', 'wave', 'ribbon', 'northern', 'band', 'flow'] },
  { id: 'mesh', words: ['mesh', 'gradient', 'blob', 'blend', 'smooth', 'soft'] },
  { id: 'plasma', words: ['fluid', 'plasma', 'liquid', 'smoke', 'ink', 'marble', 'lava', 'organic'] },
  { id: 'network', words: ['particle', 'dots', 'network', 'constellation', 'node', 'connect', 'tech'] },
  { id: 'drift', words: ['bokeh', 'orb', 'glow', 'light', 'blur', 'dreamy', 'lights'] },
  { id: 'topo', words: ['topographic', 'topo', 'contour', 'map', 'terrain', 'elevation', 'lines'] },
];

const SLOW = ['slow', 'calm', 'gentle', 'subtle', 'soft', 'minimal', 'quiet', 'serene', 'relaxed'];
const FAST = ['fast', 'energetic', 'dynamic', 'lively', 'vivid', 'bold', 'intense', 'punchy', 'vibrant'];

function darken(hex, f = 0.18) {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = Math.round(((n >> 16) & 255) * f);
  const g = Math.round(((n >> 8) & 255) * f);
  const b = Math.round((n & 255) * f);
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
}

function applyPrompt(text) {
  const t = text.toLowerCase();
  const words = t.split(/[^a-z]+/).filter(Boolean);

  // 1) preset by best keyword score
  let best = null, bestScore = 0;
  for (const ty of TYPES) {
    const score = ty.words.reduce((s, w) => s + (t.includes(w) ? 1 : 0), 0);
    if (score > bestScore) { bestScore = score; best = ty.id; }
  }
  if (best) selectPreset(best);
  const preset = currentPreset();
  const has = (k) => preset.params.some((p) => p.key === k);

  // 2) colors
  const found = [];
  for (const w of words) if (COLORS[w] && !found.includes(COLORS[w])) found.push(COLORS[w]);
  const isDark = t.includes('dark') || t.includes('night') || t.includes('deep');
  const base = isDark ? '#05060c' : '#0a0e1a';

  if (found.length) {
    if (has('palette')) {
      const pal = [base, ...found].slice(0, 6);
      while (pal.length < 2) pal.push(found[0]);
      setParam('palette', pal);
    }
    if (has('dot')) setParam('dot', found[0]);
    if (has('line')) setParam('line', found[1] || found[0]);
    if (has('bg')) setParam('bg', base);
    if (has('bgTop')) setParam('bgTop', darken(found[0], 0.3));
    if (has('bgBottom')) setParam('bgBottom', base);
  } else if (isDark) {
    if (has('bg')) setParam('bg', base);
    if (has('bgBottom')) setParam('bgBottom', base);
  }

  // 3) mood / speed
  const slow = SLOW.some((w) => t.includes(w));
  const fast = FAST.some((w) => t.includes(w));
  const lvl = slow ? 'slow' : fast ? 'fast' : 'mid';
  const pick = (k, lo, mid, hi) => { if (has(k)) setParam(k, lvl === 'slow' ? lo : lvl === 'fast' ? hi : mid); };
  pick('speed', 0.25, 0.6, 1.3);
  pick('intensity', 0.4, 0.7, 1.2);
  pick('contrast', 0.9, 1.3, 2.0);
  pick('brightness', 0.45, 0.7, 1.0);
  pick('linkOpacity', 0.3, 0.5, 0.85);
  if (slow && has('grain')) setParam('grain', 0.02);
  if (t.includes('detailed') || t.includes('complex')) { if (has('complexity')) setParam('complexity', 2.4); }

  toast(`Generated “${preset.name}”${found.length ? ' · ' + found.length + ' colors' : ''}`);
}

export function initPromptBar() {
  const form = document.getElementById('promptForm');
  const input = document.getElementById('promptInput');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value.trim();
    if (v) applyPrompt(v);
  });

  // Surprise me: randomize current preset's params + a curated palette.
  document.getElementById('randomBtn').addEventListener('click', () => {
    const preset = currentPreset();
    const r = rng((Math.random() * 1e9) | 0);
    for (const f of preset.params) {
      if (f.type === 'range') {
        const v = f.min + r() * (f.max - f.min);
        setParam(f.key, f.step >= 1 ? Math.round(v) : +v.toFixed(2));
      } else if (f.type === 'palette') {
        const keys = Object.values(COLORS).filter((c) => c !== '#0b1026');
        const n = 3 + Math.floor(r() * 2);
        const pal = ['#070a14'];
        for (let i = 0; i < n; i++) pal.push(keys[Math.floor(r() * keys.length)]);
        setParam(f.key, pal);
      } else if (f.type === 'color') {
        const keys = Object.values(COLORS);
        setParam(f.key, f.key.startsWith('bg') ? '#0a0e1a' : keys[Math.floor(r() * keys.length)]);
      }
    }
    toast('Randomized ✦');
  });
}
