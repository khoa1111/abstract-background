// Right rail (bottom): export controls + the render-to-video pipeline.
import { state, currentPreset, setExport, on } from '../state.js';
import { exportMP4, exportWebMFallback, webCodecsSupported, downloadBlob } from '../export/exporter.js';
import { toast } from '../util.js';

const RES = [
  { label: '720p', sub: '1280×720', w: 1280, h: 720 },
  { label: '1080p', sub: '1920×1080', w: 1920, h: 1080 },
  { label: '1440p', sub: '2560×1440', w: 2560, h: 1440 },
  { label: '4K UHD', sub: '3840×2160', w: 3840, h: 2160 },
];

export function initExportPanel() {
  const root = document.getElementById('exportPanel');
  root.innerHTML = `
    <div class="res-grid" id="resGrid"></div>
    <div class="grid2">
      <div><div class="g-label">Width</div><input type="number" id="w" min="16" max="7680"></div>
      <div><div class="g-label">Height</div><input type="number" id="h" min="16" max="7680"></div>
    </div>
    <div class="grid2">
      <div><div class="g-label">Duration (s)</div>
        <select id="dur"><option>3</option><option>4</option><option>5</option><option>6</option><option>8</option><option>10</option><option>12</option></select></div>
      <div><div class="g-label">FPS</div>
        <select id="fps"><option>24</option><option>30</option><option>60</option></select></div>
    </div>
    <div class="export-cta">
      <button class="btn primary" id="exportBtn">Export video</button>
      <div class="progress" id="prog"><div class="bar" id="bar"></div></div>
      <div class="export-note" id="note"></div>
    </div>`;

  const resGrid = root.querySelector('#resGrid');
  const wIn = root.querySelector('#w');
  const hIn = root.querySelector('#h');
  const dur = root.querySelector('#dur');
  const fps = root.querySelector('#fps');
  const btn = root.querySelector('#exportBtn');
  const prog = root.querySelector('#prog');
  const bar = root.querySelector('#bar');
  const note = root.querySelector('#note');

  function syncInputs() {
    wIn.value = state.export.width;
    hIn.value = state.export.height;
    dur.value = String(state.export.duration);
    fps.value = String(state.export.fps);
    resGrid.querySelectorAll('.chip2').forEach((el) => {
      const r = RES[+el.dataset.i];
      el.classList.toggle('active', r.w === state.export.width && r.h === state.export.height);
    });
  }

  RES.forEach((r, i) => {
    const el = document.createElement('button');
    el.className = 'chip2';
    el.dataset.i = i;
    el.innerHTML = `<b>${r.label}</b><span>${r.sub}</span>`;
    el.addEventListener('click', () => setExport({ width: r.w, height: r.h }));
    resGrid.appendChild(el);
  });

  const clampDim = (v) => Math.max(16, Math.min(7680, Math.round(+v || 16)));
  wIn.addEventListener('change', () => setExport({ width: clampDim(wIn.value) }));
  hIn.addEventListener('change', () => setExport({ height: clampDim(hIn.value) }));
  dur.addEventListener('change', () => setExport({ duration: +dur.value }));
  fps.addEventListener('change', () => setExport({ fps: +fps.value }));

  on('export', syncInputs);

  // Live note about export method.
  async function refreshNote() {
    const { width, height, fps: f } = state.export;
    const ok = await webCodecsSupported(width, height, f);
    note.textContent = ok
      ? `MP4 · H.264 · seamless loop · ${width}×${height}@${f}`
      : 'WebCodecs unavailable — will record WebM at preview speed (fallback).';
  }
  on('export', refreshNote);
  refreshNote();

  btn.addEventListener('click', async () => {
    const { width, height, fps: f, duration } = state.export;
    const preset = currentPreset();
    const params = JSON.parse(JSON.stringify(state.params));

    btn.disabled = true;
    prog.classList.add('on');
    bar.style.width = '0%';
    const onProgress = (p) => { bar.style.width = Math.round(p * 100) + '%'; };

    const t0 = performance.now();
    try {
      let blob, ext;
      if (await webCodecsSupported(width, height, f)) {
        btn.textContent = 'Rendering…';
        blob = await exportMP4({ preset, params, width, height, fps: f, duration, onProgress });
        ext = 'mp4';
      } else {
        btn.textContent = 'Recording…';
        toast('Using WebM fallback (no WebCodecs in this browser).');
        blob = await exportWebMFallback({ preset, params, width, height, fps: f, duration, onProgress });
        ext = 'webm';
      }
      const name = `felic-${preset.id}-${width}x${height}.${ext}`;
      downloadBlob(blob, name);
      const secs = ((performance.now() - t0) / 1000).toFixed(1);
      toast(`Exported ${name} in ${secs}s`);
    } catch (e) {
      console.error(e);
      toast('Export failed: ' + (e.message || e));
    } finally {
      btn.disabled = false;
      btn.textContent = 'Export video';
      setTimeout(() => prog.classList.remove('on'), 800);
    }
  });

  syncInputs();
}
