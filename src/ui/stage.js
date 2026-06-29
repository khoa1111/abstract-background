// Center stage: fits the preview frame to the export aspect ratio, manages the
// aspect quick-bar and safe-area overlay. The preview canvas backing-store is
// sized to its display size (× capped DPR) for crisp, performant preview.
import { state, setExport, on } from '../state.js';

const ASPECTS = [
  { label: '16:9', w: 1920, h: 1080 },
  { label: '9:16', w: 1080, h: 1920 },
  { label: '1:1', w: 1080, h: 1080 },
  { label: '4:5', w: 1080, h: 1350 },
  { label: '21:9', w: 2560, h: 1080 },
];

const PREVIEW_MAX = 1100;   // cap backing-store longest edge for perf

export function initStage() {
  const stage = document.getElementById('stage');
  const frame = document.getElementById('stageFrame');
  const canvas = document.getElementById('preview');
  const bar = document.getElementById('aspectBar');
  const safe = document.getElementById('safeArea');

  // Aspect quick-bar
  function renderBar() {
    const cur = state.export.width / state.export.height;
    bar.innerHTML = '';
    for (const a of ASPECTS) {
      const b = document.createElement('button');
      b.className = 'chip' + (Math.abs(a.w / a.h - cur) < 0.001 ? ' active' : '');
      b.textContent = a.label;
      b.addEventListener('click', () => setExport({ width: a.w, height: a.h }));
      bar.appendChild(b);
    }
    const sa = document.createElement('button');
    sa.className = 'chip' + (state.safeArea ? ' active' : '');
    sa.textContent = 'Safe area';
    sa.addEventListener('click', () => { state.safeArea = !state.safeArea; safe.classList.toggle('on', state.safeArea); renderBar(); });
    bar.appendChild(sa);
  }

  // Fit frame + size canvas backing store
  function layout() {
    const pad = 48;
    const availW = stage.clientWidth - pad;
    const availH = stage.clientHeight - pad - 30; // leave room for toolbar/status
    const ratio = state.export.width / state.export.height;
    let dispW = availW, dispH = dispW / ratio;
    if (dispH > availH) { dispH = availH; dispW = dispH * ratio; }
    frame.style.width = Math.round(dispW) + 'px';
    frame.style.height = Math.round(dispH) + 'px';

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let bw = dispW * dpr, bh = dispH * dpr;
    const longest = Math.max(bw, bh);
    if (longest > PREVIEW_MAX) { const s = PREVIEW_MAX / longest; bw *= s; bh *= s; }
    canvas.width = Math.max(2, Math.round(bw));
    canvas.height = Math.max(2, Math.round(bh));
  }

  renderBar();
  layout();
  on('export', () => { renderBar(); layout(); });
  new ResizeObserver(layout).observe(stage);
  window.addEventListener('resize', layout);
}
