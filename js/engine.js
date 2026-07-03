// Minimal WebGL2 fullscreen-shader engine. One Engine per canvas; programs are
// compiled per family and cached. `params` follows the shared uniform schema.

import { VERT_SRC, buildFragment, FAMILIES } from './shaders.js';

export const DEFAULT_PARAMS = {
  colA: '#0a0a12', colB: '#3355aa', colC: '#88bbff',
  speed: 1, scale: 1, density: 0.6, intensity: 1, angle: 90,
  brightness: 1, saturation: 1, grain: 0.04, vignette: 0.35,
};

export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    if (!gl) throw new Error('WebGL2 not supported');
    this.gl = gl;
    this.programs = new Map();
    this.family = null;
    this.params = { ...DEFAULT_PARAMS };
    this.time = 0;
    this.playing = false;
    this._raf = 0;
    this._last = 0;
    this.onFrame = null;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }

  _compile(type, src) {
    const gl = this.gl;
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error(`Shader compile error:\n${log}`);
    }
    return sh;
  }

  _program(familyId) {
    if (this.programs.has(familyId)) return this.programs.get(familyId);
    const fam = FAMILIES[familyId];
    if (!fam) throw new Error(`Unknown family: ${familyId}`);
    const gl = this.gl;
    const prog = gl.createProgram();
    gl.attachShader(prog, this._compile(gl.VERTEX_SHADER, VERT_SRC));
    gl.attachShader(prog, this._compile(gl.FRAGMENT_SHADER, buildFragment(fam.glsl)));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(`Program link error (${familyId}): ${gl.getProgramInfoLog(prog)}`);
    }
    const uniforms = {};
    for (const name of ['u_res', 'u_time', 'u_colA', 'u_colB', 'u_colC', 'u_speed',
      'u_scale', 'u_density', 'u_intensity', 'u_angle', 'u_grain', 'u_vignette',
      'u_saturation', 'u_brightness']) {
      uniforms[name] = gl.getUniformLocation(prog, name);
    }
    const entry = { prog, uniforms };
    this.programs.set(familyId, entry);
    return entry;
  }

  setFamily(id) {
    this._program(id);
    this.family = id;
  }

  setParams(patch) {
    Object.assign(this.params, patch);
  }

  resize(w, h) {
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  render(timeSec = this.time) {
    if (!this.family) return;
    const gl = this.gl;
    const { prog, uniforms } = this._program(this.family);
    const p = this.params;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(prog);
    gl.uniform2f(uniforms.u_res, this.canvas.width, this.canvas.height);
    gl.uniform1f(uniforms.u_time, timeSec);
    gl.uniform3fv(uniforms.u_colA, hexToRgb(p.colA));
    gl.uniform3fv(uniforms.u_colB, hexToRgb(p.colB));
    gl.uniform3fv(uniforms.u_colC, hexToRgb(p.colC));
    gl.uniform1f(uniforms.u_speed, p.speed);
    gl.uniform1f(uniforms.u_scale, p.scale);
    gl.uniform1f(uniforms.u_density, p.density);
    gl.uniform1f(uniforms.u_intensity, p.intensity);
    gl.uniform1f(uniforms.u_angle, (p.angle * Math.PI) / 180);
    gl.uniform1f(uniforms.u_grain, p.grain);
    gl.uniform1f(uniforms.u_vignette, p.vignette);
    gl.uniform1f(uniforms.u_saturation, p.saturation);
    gl.uniform1f(uniforms.u_brightness, p.brightness);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  start() {
    if (this.playing) return;
    this.playing = true;
    this._last = performance.now();
    const loop = (now) => {
      if (!this.playing) return;
      const dt = Math.min((now - this._last) / 1000, 0.1);
      this._last = now;
      this.time += dt;
      this.render(this.time);
      if (this.onFrame) this.onFrame(this.time);
      this._raf = requestAnimationFrame(loop);
    };
    this._raf = requestAnimationFrame(loop);
  }

  stop() {
    this.playing = false;
    cancelAnimationFrame(this._raf);
  }

  destroy() {
    this.stop();
    const ext = this.gl.getExtension('WEBGL_lose_context');
    if (ext) ext.loseContext();
  }
}
