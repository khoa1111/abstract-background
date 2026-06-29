// Aurora — flowing gradient bands. The flagship "calm background".
export default {
  id: 'aurora',
  name: 'Aurora',
  category: 'Gradient',
  desc: 'Flowing color bands',
  kind: 'shader',
  thumb: 'linear-gradient(120deg,#6d5efc,#00d4ff,#ff5c8a)',
  params: [
    { type: 'palette', key: 'palette', label: 'Palette',
      default: ['#0b1026', '#6d5efc', '#00d4ff', '#ff5c8a'] },
    { type: 'range', key: 'speed', label: 'Flow', min: 0, max: 2, step: 0.01, default: 0.6 },
    { type: 'range', key: 'scale', label: 'Scale', min: 0.4, max: 4, step: 0.05, default: 1.6 },
    { type: 'range', key: 'intensity', label: 'Glow', min: 0, max: 1.5, step: 0.01, default: 0.7 },
    { type: 'range', key: 'grain', label: 'Grain', min: 0, max: 0.15, step: 0.005, default: 0.03 },
  ],
  fragment: `
    uniform float u_speed, u_scale, u_intensity, u_grain;
    void main(){
      vec2 uv = gl_FragCoord.xy / u_resolution;
      vec2 asp = vec2(u_resolution.x / u_resolution.y, 1.0);
      vec2 p = (uv - 0.5) * asp;
      vec2 loop = vec2(cos(TAU*u_phase), sin(TAU*u_phase)) * u_speed;
      float n  = fbm(vec3(p * u_scale + loop, 0.0));
      float n2 = fbm(vec3(p * u_scale * 1.7 - loop * 0.6 + 5.2, 1.3));
      float t = 0.5 + 0.5 * sin(p.y * 1.5 + n * 2.5 + n2 * 1.5);
      vec3 col = palette(clamp(t, 0.0, 1.0));
      col *= 0.65 + 0.7 * u_intensity * (0.5 + 0.5 * n);
      col += (dither(gl_FragCoord.xy) - 0.5) * u_grain;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};
