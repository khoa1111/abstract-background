// Video (WebM) and PNG export. Rendering happens on a dedicated offscreen
// canvas at the exact target resolution, driven in real time through
// captureStream + MediaRecorder.

import { Engine } from './engine.js';

export const SIZE_PRESETS = [
  { id: 'fhd',       label: 'Full HD · 1920×1080',      w: 1920, h: 1080 },
  { id: 'uhd4k',     label: '4K UHD · 3840×2160',       w: 3840, h: 2160 },
  { id: 'qhd',       label: '2K QHD · 2560×1440',       w: 2560, h: 1440 },
  { id: 'vertical',  label: 'Vertical · 1080×1920',     w: 1080, h: 1920 },
  { id: 'square',    label: 'Square · 1080×1080',       w: 1080, h: 1080 },
  { id: 'ledwide',   label: 'LED Ultrawide · 3840×1080',w: 3840, h: 1080 },
  { id: 'ledwide2',  label: 'LED Wide · 2880×1080',     w: 2880, h: 1080 },
  { id: 'custom',    label: 'Custom size…',             w: 0,    h: 0 },
];

const MAX_DIM = 7680;

function pickMime() {
  const candidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  for (const m of candidates) {
    if (window.MediaRecorder && MediaRecorder.isTypeSupported(m)) return m;
  }
  return null;
}

export class Exporter {
  constructor() {
    this.active = false;
    this._abort = false;
  }

  // opts: { family, params, width, height, duration, fps, onProgress(frac), startTime }
  async recordVideo(opts) {
    const { family, params, duration, fps } = opts;
    const width = Math.min(Math.max(16, opts.width | 0), MAX_DIM);
    const height = Math.min(Math.max(16, opts.height | 0), MAX_DIM);
    const mime = pickMime();
    if (!mime) throw new Error('MediaRecorder WebM is not supported in this browser. Use Chrome/Edge/Firefox.');

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const engine = new Engine(canvas);
    engine.setFamily(family);
    engine.setParams({ ...params });

    // ~0.2 bits per pixel per frame gives ≈12 Mbps @1080p30, ≈50 Mbps @4K30.
    const bitrate = Math.min(width * height * fps * 0.2, 90e6);
    const stream = canvas.captureStream(fps);
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: bitrate });
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };

    this.active = true;
    this._abort = false;

    const blob = await new Promise((resolve, reject) => {
      rec.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
      rec.onerror = (e) => reject(e.error || new Error('Recorder error'));
      rec.start(250);

      const t0 = performance.now();
      const startTime = opts.startTime || 0;
      const tick = () => {
        if (this._abort) { rec.stop(); return; }
        const elapsed = (performance.now() - t0) / 1000;
        if (elapsed >= duration) {
          engine.render(startTime + duration);
          rec.stop();
          return;
        }
        engine.render(startTime + elapsed);
        if (opts.onProgress) opts.onProgress(elapsed / duration);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }).finally(() => {
      this.active = false;
      engine.destroy();
    });

    if (this._abort) throw new Error('cancelled');
    if (opts.onProgress) opts.onProgress(1);
    return blob;
  }

  cancel() { this._abort = true; }

  async snapshotPNG({ family, params, width, height, time = 0 }) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.min(Math.max(16, width | 0), MAX_DIM);
    canvas.height = Math.min(Math.max(16, height | 0), MAX_DIM);
    const engine = new Engine(canvas);
    try {
      engine.setFamily(family);
      engine.setParams({ ...params });
      engine.render(time);
      return await new Promise((res, rej) =>
        canvas.toBlob(b => b ? res(b) : rej(new Error('toBlob failed')), 'image/png'));
    } finally {
      engine.destroy();
    }
  }
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
