// Minimal WebGL fullscreen-quad shader runner.
// One instance owns one <canvas>. It compiles+caches a program per preset and
// sets uniforms by introspecting the program's ACTIVE_UNIFORMS, so presets only
// declare the uniforms they actually use (no mismatch / "not found" errors).

import { COMMON_GLSL, VERTEX_SRC } from './glsl.js';
import { hexToRgb } from '../util.js';

export class ShaderRunner {
  constructor() {
    this.canvas = document.createElement('canvas');
    const opts = { premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false, alpha: false };
    this.gl = this.canvas.getContext('webgl', opts) || this.canvas.getContext('experimental-webgl', opts);
    if (!this.gl) throw new Error('WebGL not supported');
    this.programs = new Map();
    this._initQuad();
  }

  _initQuad() {
    const gl = this.gl;
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    // Single oversized triangle covering the viewport.
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    this.quad = buf;
  }

  _compile(type, src) {
    const gl = this.gl;
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error('Shader compile error: ' + log);
    }
    return sh;
  }

  _program(preset) {
    if (this.programs.has(preset.id)) return this.programs.get(preset.id);
    const gl = this.gl;
    const vs = this._compile(gl.VERTEX_SHADER, VERTEX_SRC);
    const fs = this._compile(gl.FRAGMENT_SHADER, COMMON_GLSL + '\n' + preset.fragment);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, 'a_pos');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error('Program link error: ' + gl.getProgramInfoLog(prog));
    }
    // Cache active uniform locations.
    const uniforms = {};
    const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(prog, i);
      uniforms[info.name] = { loc: gl.getUniformLocation(prog, info.name), size: info.size };
    }
    const entry = { prog, uniforms };
    this.programs.set(preset.id, entry);
    return entry;
  }

  /** Render a shader preset into this.canvas at (w,h). */
  draw(preset, params, w, h, phase, time) {
    const gl = this.gl;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    gl.viewport(0, 0, w, h);

    const { prog, uniforms } = this._program(preset);
    gl.useProgram(prog);

    // Build a lookup of param key -> schema type.
    const typeOf = {};
    for (const f of preset.params) typeOf[f.key] = f.type;

    // Palette (flatten up to 6 stops).
    const pal = params.palette || [];
    const flat = new Float32Array(18);
    for (let i = 0; i < 6; i++) {
      const c = hexToRgb(pal[Math.min(i, pal.length - 1)] || '#000000');
      flat[i * 3] = c[0]; flat[i * 3 + 1] = c[1]; flat[i * 3 + 2] = c[2];
    }

    for (const name in uniforms) {
      const u = uniforms[name];
      if (name === 'u_resolution') { gl.uniform2f(u.loc, w, h); continue; }
      if (name === 'u_time') { gl.uniform1f(u.loc, time); continue; }
      if (name === 'u_phase') { gl.uniform1f(u.loc, phase); continue; }
      if (name === 'u_paletteCount') { gl.uniform1f(u.loc, Math.max(2, pal.length)); continue; }
      if (name.indexOf('u_palette') === 0) { gl.uniform3fv(u.loc, flat); continue; }

      // Generic: u_<key> -> param value
      const key = name.slice(2);
      if (!(key in params)) continue;
      const t = typeOf[key];
      if (t === 'color') {
        const c = hexToRgb(params[key]);
        gl.uniform3f(u.loc, c[0], c[1], c[2]);
      } else {
        // range / toggle / numeric-select
        gl.uniform1f(u.loc, Number(params[key]) || 0);
      }
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
