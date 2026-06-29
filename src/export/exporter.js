// Video export.
//
// Primary path: WebCodecs VideoEncoder + mp4-muxer. Each frame is rendered
// deterministically to an offscreen canvas at the *target* resolution (so 4K
// export is decoupled from preview size) and fed to the H.264 encoder. This is
// frame-accurate and seamless-loop safe.
//
// Fallback: MediaRecorder captures a real-time canvas stream to WebM (used when
// WebCodecs / H.264 isn't available). Lower fidelity, real-time only.

import { createRenderer } from '../render/renderer.js';

const MUXER_URL = 'https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.1/+esm';

function bitrateFor(w, h, fps) {
  // ~0.12 bits per pixel per frame, clamped to sane bounds.
  const bpp = 0.12;
  return Math.round(Math.min(Math.max(w * h * fps * bpp, 2_000_000), 80_000_000));
}

async function pickCodec(w, h, fps) {
  // Try high profile first, then main/baseline; level rises with resolution.
  const candidates = ['avc1.640034', 'avc1.640033', 'avc1.640028', 'avc1.4d0032', 'avc1.42e01f'];
  if (typeof VideoEncoder === 'undefined' || !VideoEncoder.isConfigSupported) return null;
  for (const codec of candidates) {
    try {
      const cfg = { codec, width: w, height: h, bitrate: bitrateFor(w, h, fps), framerate: fps };
      const res = await VideoEncoder.isConfigSupported(cfg);
      if (res && res.supported) return codec;
    } catch (_) { /* try next */ }
  }
  return null;
}

export async function webCodecsSupported(w, h, fps) {
  return (await pickCodec(w, h, fps)) !== null;
}

/**
 * Export with WebCodecs → MP4 Blob.
 * @param onProgress (0..1)
 */
export async function exportMP4({ preset, params, width, height, fps, duration, onProgress }) {
  const codec = await pickCodec(width, height, fps);
  if (!codec) throw new Error('NO_WEBCODECS');

  const { Muxer, ArrayBufferTarget } = await import(/* @vite-ignore */ MUXER_URL);

  const muxer = new Muxer({
    target: new ArrayBufferTarget(),
    video: { codec: 'avc', width, height, frameRate: fps },
    fastStart: 'in-memory',
  });

  const encoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (e) => console.error('Encoder error:', e),
  });
  encoder.configure({
    codec, width, height,
    bitrate: bitrateFor(width, height, fps),
    framerate: fps,
  });

  const renderer = createRenderer();
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const totalFrames = Math.max(1, Math.round(duration * fps));
  const usPerFrame = 1_000_000 / fps;

  for (let i = 0; i < totalFrames; i++) {
    const phase = i / totalFrames;            // 0..1 exclusive -> perfect loop
    renderer.render(canvas, preset, params, width, height, phase, phase * duration);

    const frame = new VideoFrame(canvas, {
      timestamp: Math.round(i * usPerFrame),
      duration: Math.round(usPerFrame),
    });
    encoder.encode(frame, { keyFrame: i % Math.max(1, Math.round(fps)) === 0 });
    frame.close();

    // Backpressure so memory stays bounded on long/4K renders.
    if (encoder.encodeQueueSize > 6) {
      await new Promise((r) => setTimeout(r, 0));
      while (encoder.encodeQueueSize > 6) await new Promise((r) => setTimeout(r, 4));
    }
    if (onProgress) onProgress((i + 1) / totalFrames * 0.97);
  }

  await encoder.flush();
  muxer.finalize();
  if (onProgress) onProgress(1);

  return new Blob([muxer.target.buffer], { type: 'video/mp4' });
}

/**
 * Fallback: record a live canvas at the requested resolution to WebM.
 * Renders in real time (driven by rAF) for `duration` seconds.
 */
export async function exportWebMFallback({ preset, params, width, height, fps, duration, onProgress }) {
  if (typeof MediaRecorder === 'undefined') throw new Error('NO_RECORDER');

  const renderer = createRenderer();
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']
    .find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';

  const stream = canvas.captureStream(fps);
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: bitrateFor(width, height, fps) });
  const chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);

  return new Promise((resolve, reject) => {
    rec.onstop = () => resolve(new Blob(chunks, { type: mime }));
    rec.onerror = reject;
    rec.start();

    const start = performance.now();
    function tick(now) {
      const elapsed = (now - start) / 1000;
      const phase = (elapsed / duration) % 1;
      renderer.render(canvas, preset, params, width, height, phase, elapsed);
      if (onProgress) onProgress(Math.min(elapsed / duration, 1));
      if (elapsed >= duration) { rec.stop(); return; }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
