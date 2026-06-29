// A Renderer draws any preset (shader OR canvas2d) onto a single 2D target
// canvas. Shader presets render to an internal WebGL canvas and are blitted in;
// canvas2d presets draw directly. The same Renderer powers both the live
// preview and the (offscreen, full-resolution) export — guaranteeing the
// exported video matches the preview exactly.

import { ShaderRunner } from './shaderRunner.js';

export function createRenderer() {
  let glRunner = null;
  let glFailed = false;

  function ensureGL() {
    if (glRunner) return glRunner;
    if (glFailed) return null;
    try { glRunner = new ShaderRunner(); }
    catch (e) { glFailed = true; console.error(e); }
    return glRunner;
  }

  /**
   * @param target  a 2D <canvas> to draw into
   * @param preset  preset module
   * @param params  current parameter values
   */
  function render(target, preset, params, w, h, phase, time) {
    w = Math.max(2, Math.round(w));
    h = Math.max(2, Math.round(h));
    if (target.width !== w) target.width = w;
    if (target.height !== h) target.height = h;
    const ctx = target.getContext('2d');

    if (preset.kind === 'shader') {
      const r = ensureGL();
      if (!r) {
        ctx.fillStyle = '#111';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#888';
        ctx.font = '14px sans-serif';
        ctx.fillText('WebGL unavailable', 16, 28);
        return;
      }
      r.draw(preset, params, w, h, phase, time);
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(r.canvas, 0, 0, w, h);
    } else {
      preset.draw(ctx, { width: w, height: h, phase, time, params });
    }
  }

  return { render };
}
