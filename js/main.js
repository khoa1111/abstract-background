import { Engine, DEFAULT_PARAMS } from './engine.js';
import { FAMILIES } from './shaders.js';
import { CATEGORIES, PRESETS } from './presets.js';
import { Exporter, SIZE_PRESETS, downloadBlob } from './export.js';
import { promptToPreset } from './prompt.js';

const $ = (id) => document.getElementById(id);

/* ---------------- stage engine ---------------- */
const view = $('view');
const engine = new Engine(view);
const exporter = new Exporter();

let currentPreset = null;
let activeCategory = null;
let searchTerm = '';

const ASPECTS = { '16:9': 16 / 9, '32:9': 32 / 9, '9:16': 9 / 16, '1:1': 1, '4:3': 4 / 3 };
let aspect = 16 / 9;

function fitCanvas() {
  const wrap = view.closest('.stage-canvas-wrap');
  const box = wrap.getBoundingClientRect();
  const pad = 8;
  let w = box.width - pad * 2, h = box.height - pad * 2;
  if (w / h > aspect) w = h * aspect; else h = w / aspect;
  view.style.width = `${Math.floor(w)}px`;
  view.style.height = `${Math.floor(h)}px`;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rw = Math.min(Math.floor(w * dpr), 1920);
  engine.resize(rw, Math.floor(rw / aspect));
  if (!engine.playing) engine.render();
}
window.addEventListener('resize', fitCanvas);

/* ---------------- slider controls ---------------- */
const MOTION_SLIDERS = [
  { key: 'speed', label: 'Speed', min: 0, max: 3, step: 0.01 },
  { key: 'scale', label: 'Scale', min: 0.2, max: 3, step: 0.01 },
  { key: 'density', label: 'Density', min: 0, max: 1, step: 0.01 },
  { key: 'intensity', label: 'Intensity', min: 0, max: 2, step: 0.01 },
  { key: 'angle', label: 'Direction', min: 0, max: 360, step: 1 },
];
const POST_SLIDERS = [
  { key: 'brightness', label: 'Brightness', min: 0.2, max: 2, step: 0.01 },
  { key: 'saturation', label: 'Saturation', min: 0, max: 2, step: 0.01 },
  { key: 'grain', label: 'Grain', min: 0, max: 0.3, step: 0.005 },
  { key: 'vignette', label: 'Vignette', min: 0, max: 1, step: 0.01 },
];
const sliderEls = {};

function buildSliders(defs, mount) {
  for (const def of defs) {
    const row = document.createElement('div');
    row.className = 'slider-row';
    row.innerHTML = `<label>${def.label}</label>
      <input type="range" min="${def.min}" max="${def.max}" step="${def.step}">
      <output></output>`;
    const input = row.querySelector('input');
    const out = row.querySelector('output');
    input.addEventListener('input', () => {
      const v = parseFloat(input.value);
      engine.setParams({ [def.key]: v });
      out.textContent = def.key === 'angle' ? `${v}°` : v.toFixed(2);
      if (!engine.playing) engine.render();
    });
    mount.appendChild(row);
    sliderEls[def.key] = { input, out, def };
  }
}
buildSliders(MOTION_SLIDERS, $('sliders'));
buildSliders(POST_SLIDERS, $('postSliders'));

const colorEls = { colA: $('colA'), colB: $('colB'), colC: $('colC') };
for (const [key, el] of Object.entries(colorEls)) {
  el.addEventListener('input', () => {
    engine.setParams({ [key]: el.value });
    if (!engine.playing) engine.render();
  });
}

function syncControls() {
  const p = engine.params;
  for (const [key, { input, out, def }] of Object.entries(sliderEls)) {
    input.value = p[key];
    out.textContent = def.key === 'angle' ? `${Math.round(p[key])}°` : Number(p[key]).toFixed(2);
  }
  for (const [key, el] of Object.entries(colorEls)) el.value = p[key];
}

/* ---------------- preset application ---------------- */
function applyPreset(preset, { scroll = false } = {}) {
  currentPreset = preset;
  engine.setFamily(preset.family);
  engine.setParams({ ...DEFAULT_PARAMS, ...preset.params });
  syncControls();
  const fam = FAMILIES[preset.family];
  $('presetName').childNodes[0].textContent = preset.name;
  $('presetMeta').textContent = `${fam.icon} ${fam.name} · ${preset.category}`;
  document.querySelectorAll('.tile.active').forEach(t => t.classList.remove('active'));
  const tile = document.querySelector(`.tile[data-id="${CSS.escape(preset.id)}"]`);
  if (tile) {
    tile.classList.add('active');
    if (scroll) tile.scrollIntoView({ block: 'nearest' });
  }
  if (!engine.playing) engine.render();
}

/* ---------------- thumbnails (lazy, shared renderer) ---------------- */
const thumbCanvas = document.createElement('canvas');
thumbCanvas.width = 192; thumbCanvas.height = 108;
const thumbEngine = new Engine(thumbCanvas);
const thumbCache = new Map();
const thumbQueue = [];
let thumbBusy = false;

function pumpThumbs() {
  if (thumbBusy) return;
  thumbBusy = true;
  const step = () => {
    for (let i = 0; i < 3; i++) {
      const job = thumbQueue.shift();
      if (!job) { thumbBusy = false; return; }
      const { preset, img } = job;
      let url = thumbCache.get(preset.id);
      if (!url) {
        try {
          thumbEngine.setFamily(preset.family);
          thumbEngine.setParams({ ...DEFAULT_PARAMS, ...preset.params, grain: 0 });
          thumbEngine.render(4.2);
          url = thumbCanvas.toDataURL('image/jpeg', 0.72);
          thumbCache.set(preset.id, url);
        } catch (err) {
          console.error('thumb failed', preset.id, err);
        }
      }
      if (url && img.isConnected) img.src = url;
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const thumbObserver = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    thumbObserver.unobserve(e.target);
    const preset = PRESETS.find(p => p.id === e.target.closest('.tile').dataset.id);
    if (preset) { thumbQueue.push({ preset, img: e.target }); pumpThumbs(); }
  }
}, { root: $('grid'), rootMargin: '250px' });

/* ---------------- library ---------------- */
function filteredPresets() {
  const q = searchTerm.trim().toLowerCase();
  return PRESETS.filter(p =>
    (!activeCategory || p.category === activeCategory) &&
    (!q || p.name.toLowerCase().includes(q) || p.family.includes(q) || p.category.toLowerCase().includes(q)));
}

function renderCats() {
  const mount = $('cats');
  mount.innerHTML = '';
  const all = document.createElement('button');
  all.className = 'cat' + (activeCategory === null ? ' active' : '');
  all.textContent = `All ${PRESETS.length}`;
  all.onclick = () => { activeCategory = null; renderCats(); renderGrid(); };
  mount.appendChild(all);
  for (const cat of CATEGORIES) {
    const n = PRESETS.filter(p => p.category === cat).length;
    const b = document.createElement('button');
    b.className = 'cat' + (activeCategory === cat ? ' active' : '');
    b.textContent = `${cat} ${n}`;
    b.onclick = () => { activeCategory = activeCategory === cat ? null : cat; renderCats(); renderGrid(); };
    mount.appendChild(b);
  }
}

function renderGrid() {
  const grid = $('grid');
  grid.innerHTML = '';
  const list = filteredPresets();
  $('libCount').textContent = `${list.length} preset${list.length === 1 ? '' : 's'}`;
  const frag = document.createDocumentFragment();
  for (const p of list) {
    const tile = document.createElement('div');
    tile.className = 'tile' + (currentPreset && currentPreset.id === p.id ? ' active' : '');
    tile.dataset.id = p.id;
    const img = document.createElement('img');
    img.className = 'thumb';
    img.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
    img.alt = p.name;
    img.style.setProperty('--c0', p.params.colA);
    img.style.setProperty('--c1', p.params.colB);
    img.style.setProperty('--c2', p.params.colC);
    const cached = thumbCache.get(p.id);
    if (cached) img.src = cached; else thumbObserver.observe(img);
    const label = document.createElement('div');
    label.className = 'label';
    label.textContent = p.name;
    label.title = p.name;
    tile.append(img, label);
    tile.onclick = () => applyPreset(p);
    frag.appendChild(tile);
  }
  grid.appendChild(frag);
}

$('search').addEventListener('input', (e) => { searchTerm = e.target.value; renderGrid(); });

/* ---------------- transport ---------------- */
$('playBtn').onclick = () => {
  if (engine.playing) { engine.stop(); $('playBtn').textContent = '▶ Play'; }
  else { engine.start(); $('playBtn').textContent = '⏸ Pause'; }
};
$('restartBtn').onclick = () => { engine.time = 0; if (!engine.playing) engine.render(); };
$('aspect').onchange = (e) => {
  aspect = ASPECTS[e.target.value];
  $('badge').textContent = `preview · ${e.target.value}`;
  fitCanvas();
};
$('fsBtn').onclick = () => {
  const frame = view.closest('.canvas-frame');
  if (document.fullscreenElement) document.exitFullscreen();
  else frame.requestFullscreen().then(() => setTimeout(fitCanvas, 120)).catch(() => {});
};
document.addEventListener('fullscreenchange', () => setTimeout(fitCanvas, 120));
engine.onFrame = (t) => { $('clock').textContent = `${t.toFixed(1)}s`; };

$('swapColors').onclick = () => {
  const { colA, colB, colC } = engine.params;
  engine.setParams({ colA: colB, colB: colC, colC: colA });
  syncControls();
  if (!engine.playing) engine.render();
};
$('resetParams').onclick = () => {
  if (currentPreset) applyPreset(currentPreset);
};

/* ---------------- prompt & random ---------------- */
function runPrompt() {
  const text = $('promptInput').value.trim();
  if (!text) { toast('Type a description first — English or tiếng Việt both work.'); return; }
  const preset = promptToPreset(text);
  applyPreset(preset);
  toast(`Generated “${preset.name}” — tweak it on the right, or Generate again for a variation.`);
}
$('promptBtn').onclick = runPrompt;
$('promptInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') runPrompt(); });

$('randomBtn').onclick = () => {
  const list = filteredPresets();
  const pool = list.length ? list : PRESETS;
  applyPreset(pool[Math.floor(Math.random() * pool.length)], { scroll: true });
};

/* ---------------- export ---------------- */
const sizeSel = $('sizeSel');
for (const s of SIZE_PRESETS) {
  const opt = document.createElement('option');
  opt.value = s.id;
  opt.textContent = s.label;
  sizeSel.appendChild(opt);
}
sizeSel.onchange = () => {
  $('customSize').classList.toggle('visible', sizeSel.value === 'custom');
};

function exportSize() {
  const sp = SIZE_PRESETS.find(s => s.id === sizeSel.value);
  if (sp.id === 'custom') {
    return { w: parseInt($('customW').value, 10) || 1920, h: parseInt($('customH').value, 10) || 1080 };
  }
  return { w: sp.w, h: sp.h };
}

function slugName() {
  return (currentPreset ? currentPreset.name : 'backdrop')
    .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'backdrop';
}

$('recordBtn').onclick = async () => {
  if (!currentPreset || exporter.active) return;
  const { w, h } = exportSize();
  const duration = Math.min(Math.max(parseFloat($('durInput').value) || 10, 1), 120);
  const fps = parseInt($('fpsSel').value, 10);
  $('recordBtn').disabled = true;
  $('pngBtn').disabled = true;
  $('progressWrap').classList.add('visible');
  const fill = $('progressFill');
  const label = $('progressText');
  try {
    const blob = await exporter.recordVideo({
      family: currentPreset.family,
      params: { ...engine.params },
      width: w, height: h, duration, fps,
      startTime: engine.time,
      onProgress: (f) => {
        fill.style.width = `${Math.round(f * 100)}%`;
        label.textContent = `Recording ${w}×${h} · ${(f * duration).toFixed(1)}/${duration}s`;
      },
    });
    downloadBlob(blob, `${slugName()}-${w}x${h}-${fps}fps.webm`);
    toast(`Exported ${w}×${h} · ${duration}s · ${(blob.size / 1048576).toFixed(1)} MB`);
  } catch (err) {
    if (String(err.message) === 'cancelled') toast('Export cancelled.');
    else { console.error(err); toast(`Export failed: ${err.message}`); }
  } finally {
    $('recordBtn').disabled = false;
    $('pngBtn').disabled = false;
    $('progressWrap').classList.remove('visible');
    fill.style.width = '0%';
  }
};
$('cancelBtn').onclick = () => exporter.cancel();

$('pngBtn').onclick = async () => {
  if (!currentPreset) return;
  const { w, h } = exportSize();
  try {
    const blob = await exporter.snapshotPNG({
      family: currentPreset.family,
      params: { ...engine.params },
      width: w, height: h, time: engine.time,
    });
    downloadBlob(blob, `${slugName()}-${w}x${h}.png`);
    toast(`Saved PNG ${w}×${h}`);
  } catch (err) {
    console.error(err); toast(`Snapshot failed: ${err.message}`);
  }
};

/* ---------------- toast ---------------- */
let toastTimer = 0;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3400);
}

/* ---------------- boot ---------------- */
renderCats();
renderGrid();
fitCanvas();
applyPreset(PRESETS.find(p => p.id.startsWith('particles-rising-dust')) || PRESETS[0], { scroll: true });
engine.start();
