// Plasma / Fluid — organic liquid motion.
export default {
  id: 'plasma',
  name: 'Plasma Fluid',
  category: 'Fluid',
  desc: 'Organic liquid motion',
  kind: 'shader',
  thumb: 'conic-gradient(from 90deg,#6d5efc,#00d4ff,#ff5c8a,#6d5efc)',
  params: [
    { type: 'palette', key: 'palette', label: 'Palette',
      default: ['#06121f', '#0e7490', '#22d3ee', '#a78bfa', '#f0abfc'] },
    { type: 'range', key: 'speed', label: 'Flow', min: 0, max: 2, step: 0.01, default: 0.7 },
    { type: 'range', key: 'scale', label: 'Scale', min: 0.5, max: 4, step: 0.05, default: 1.8 },
    { type: 'range', key: 'complexity', label: 'Detail', min: 0.5, max: 3, step: 0.05, default: 1.4 },
    { type: 'range', key: 'contrast', label: 'Contrast', min: 0.5, max: 2.5, step: 0.05, default: 1.3 },
  ],
  fragment: `
    uniform float u_speed, u_scale, u_complexity, u_contrast;
    void main(){
      vec2 uv = gl_FragCoord.xy / u_resolution;
      vec2 asp = vec2(u_resolution.x / u_resolution.y, 1.0);
      vec2 p = (uv - 0.5) * asp * u_scale;
      vec2 loop = vec2(cos(TAU*u_phase), sin(TAU*u_phase)) * u_speed;
      float v = 0.0;
      v += snoise(vec3(p + loop, 0.0));
      v += 0.5 * snoise(vec3(p * 2.0 * u_complexity - loop, 1.7));
      v += 0.25 * snoise(vec3(p * 4.0 * u_complexity + loop * 0.5, 3.3));
      v = v * u_contrast;
      float t = 0.5 + 0.5 * sin(v * 3.14159);
      vec3 col = palette(t);
      col += (dither(gl_FragCoord.xy) - 0.5) * 0.02;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};
