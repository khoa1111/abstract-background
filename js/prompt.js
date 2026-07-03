// Prompt → preset generator. Rule-based keyword matching, English + Vietnamese
// (with and without diacritics), so it runs fully offline and deterministically.

import { PALETTES } from './presets.js';
import { DEFAULT_PARAMS } from './engine.js';

function normalize(s) {
  return s.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

// keyword → shader family votes. Keys are diacritic-free lowercase.
const FAMILY_KEYWORDS = {
  nebula:      ['nebula', 'galaxy', 'thien ha', 'tinh van', 'vu tru', 'space', 'cosmos', 'cosmic', 'milky way', 'ngan ha'],
  starfield:   ['star', 'stars', 'ngoi sao', 'sao bang', 'starfield', 'warp', 'bau troi sao', 'troi sao'],
  aurora:      ['aurora', 'cuc quang', 'northern light', 'bac cuc quang'],
  cloudsky:    ['sky', 'cloud', 'may', 'bau troi', 'troi', 'sunset', 'hoang hon', 'binh minh', 'sunrise', 'golden hour'],
  gradientflow:['gradient', 'chuyen mau', 'mau sac', 'mesh', 'soft background', 'color wash', 'nen mem'],
  silk:        ['silk', 'lua', 'vai', 'fabric', 'satin', 'ao dai', 'drapery', 'ruy bang', 'ribbon'],
  particles:   ['particle', 'hat', 'bui', 'dust', 'ember', 'tan lua', 'snow', 'tuyet', 'firefly', 'dom dom', 'confetti'],
  bokeh:       ['bokeh', 'blur light', 'anh den mo', 'den mo', 'lap lanh', 'sparkle', 'glitter'],
  fireworks:   ['firework', 'phao hoa', 'countdown', 'dem nguoc', 'tet', 'nam moi', 'new year', 'celebration', 'chao nam'],
  rays:        ['ray', 'god ray', 'tia sang', 'anh sang', 'nang', 'sunbeam', 'volumetric', 'hao quang'],
  tunnel:      ['tunnel', 'duong ham', 'vortex', 'xoay', 'hyperspace'],
  retrogrid:   ['retro', 'synthwave', 'vaporwave', 'grid', 'luoi', '80s', 'outrun'],
  techlines:   ['tech', 'cong nghe', 'hud', 'data', 'du lieu', 'digital', 'so', 'circuit', 'mach', 'network', 'mang', 'code', 'ai', 'corporate', 'kick off', 'kickoff', 'vision'],
  liquid:      ['liquid', 'marble', 'fluid', 'chat long', 'van da', 'da cam thach', 'molten', 'kim loai long'],
  waves:       ['wave', 'song', 'bien', 'ocean', 'nuoc', 'water', 'am thanh', 'sound wave', 'waveform'],
  gyroid:      ['3d', 'geometry', 'hinh hoc', 'gyroid', 'structure', 'cau truc', 'abstract 3d', 'metal', 'khoi 3d', 'khoi hop'],
  kaleido:     ['kaleido', 'mandala', 'van hoa', 'doi xung', 'symmetry', 'psychedelic', 'ao giac'],
  smoke:       ['smoke', 'khoi', 'ink', 'muc', 'suong', 'fog', 'mist', 'haze'],
  orbs:        ['lantern', 'den long', 'hoa dang', 'den troi', 'orb', 'floating light', 'den hoa'],
  beams:       ['beam', 'den quet', 'spotlight', 'san khau', 'stage light', 'laser', 'concert', 'dj', 'edm'],
  plasma:      ['plasma', 'rave', 'trippy', 'song mau'],
};

// mood keywords → { family?, palette tags, param overrides }
const MOOD_KEYWORDS = [
  { kw: ['gala', 'sang trong', 'luxury', 'da tiec', 'dang cap', 'elegant', 'quy phai', 'year end', 'tat nien', 'yep'],
    fam: 'particles', tags: ['gold', 'luxury'], params: { speed: 0.6 } },
  { kw: ['wedding', 'cuoi', 'dam cuoi', 'hon le', 'romantic', 'lang man', 'tinh yeu', 'love'],
    fam: 'bokeh', tags: ['pink', 'white', 'wedding'], params: { speed: 0.4, intensity: 0.9 } },
  { kw: ['tet', 'xuan', 'lunar new year', 'nam moi'], fam: 'fireworks', tags: ['red', 'gold', 'tet'], params: {} },
  { kw: ['edm', 'dj', 'rave', 'soi dong', 'party', 'energetic', 'nhay'], fam: null, tags: ['neon', 'cyan', 'pink'], params: { speed: 1.8, intensity: 1.4 } },
  { kw: ['corporate', 'cong ty', 'doanh nghiep', 'hoi nghi', 'conference', 'kick off'], fam: 'techlines', tags: ['blue', 'tech'], params: {} },
];

const COLOR_KEYWORDS = {
  gold:   ['gold', 'vang', 'golden', 'kim'],
  red:    ['red', 'do'],
  blue:   ['blue', 'xanh duong', 'xanh bien', 'navy', 'xanh da troi'],
  green:  ['green', 'xanh la', 'xanh luc', 'jade', 'ngoc'],
  purple: ['purple', 'tim', 'violet'],
  pink:   ['pink', 'hong'],
  orange: ['orange', 'cam'],
  cyan:   ['cyan', 'xanh ngoc'],
  white:  ['white', 'trang', 'bac', 'silver'],
  black:  ['black', 'den toi'],
  pastel: ['pastel', 'nhe nhang diu'],
  neon:   ['neon'],
};

const SPEED_KEYWORDS = {
  fast: ['fast', 'nhanh', 'soi dong', 'energetic', 'manh me', 'intense', 'boc chay'],
  slow: ['slow', 'cham', 'nhe nhang', 'calm', 'em diu', 'thu gian', 'gentle', 'binh yen'],
};

const DENSITY_KEYWORDS = {
  dense:  ['dense', 'day', 'nhieu', 'day dac', 'full'],
  sparse: ['sparse', 'thua', 'it', 'toi gian', 'minimal', 'don gian'],
};

function countHits(text, words) {
  let n = 0;
  for (const w of words) if (text.includes(w)) n += w.length > 3 ? 2 : 1;
  return n;
}

export function promptToPreset(prompt, rng = Math.random) {
  const text = ' ' + normalize(prompt) + ' ';

  // 1. family votes
  let family = null, best = 0;
  for (const [fam, words] of Object.entries(FAMILY_KEYWORDS)) {
    const score = countHits(text, words);
    if (score > best) { best = score; family = fam; }
  }

  // 2. mood
  const params = {};
  const wantTags = [];
  for (const mood of MOOD_KEYWORDS) {
    if (countHits(text, mood.kw) > 0) {
      if (!family && mood.fam) family = mood.fam;
      wantTags.push(...mood.tags);
      Object.assign(params, mood.params);
    }
  }

  // 3. colors
  for (const [tag, words] of Object.entries(COLOR_KEYWORDS)) {
    if (countHits(text, words) > 0) wantTags.push(tag);
  }

  // 4. pick palette by tag overlap
  let palette = null, palBest = -1;
  for (const pal of PALETTES) {
    let score = 0;
    for (const tag of wantTags) if (pal.tags.includes(tag)) score += 1;
    score += rng() * 0.5; // tie-break variety
    if (score > palBest) { palBest = score; palette = pal; }
  }

  // 5. fallbacks
  if (!family) {
    const pool = ['gradientflow', 'nebula', 'silk', 'particles', 'liquid', 'bokeh'];
    family = pool[Math.floor(rng() * pool.length)];
  }

  // 6. modifiers
  if (countHits(text, SPEED_KEYWORDS.fast)) params.speed = 1.9;
  if (countHits(text, SPEED_KEYWORDS.slow)) params.speed = 0.35;
  if (countHits(text, DENSITY_KEYWORDS.dense)) params.density = 0.9;
  if (countHits(text, DENSITY_KEYWORDS.sparse)) params.density = 0.3;

  return {
    id: 'prompt-' + Date.now(),
    name: prompt.length > 42 ? prompt.slice(0, 42) + '…' : prompt,
    family,
    category: 'Generated',
    palette: palette.id,
    params: {
      ...DEFAULT_PARAMS,
      colA: palette.colors[0], colB: palette.colors[1], colC: palette.colors[2],
      ...params,
    },
  };
}
