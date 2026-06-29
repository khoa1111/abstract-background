// Topographic — animated contour lines over a noise height field.
export default {
  id: 'topo',
  name: 'Topographic',
  category: 'Geometric',
  desc: 'Animated contour lines',
  kind: 'shader',
  thumb: 'repeating-linear-gradient(60deg,#0b1026 0 6px,#6d5efc 6px 7px)',
  params: [
    { type: 'palette', key: 'palette', label: 'Palette',
      default: ['#070b18', '#1e2a55', '#6d5efc', '#00d4ff'] },
    { type: 'range', key: 'scale', label: 'Scale', min: 0.5, max: 4, step: 0.05, default: 1.7 },
    { type: 'range', key: 'speed', label: 'Drift', min: 0, max: 1.5, step: 0.01, default: 0.35 },
    { type: 'range', key: 'lines', label: 'Lines', min: 4, max: 40, step: 1, default: 16 },
    { type: 'range', key: 'thickness', label: 'Thickness', min: 0.02, max: 0.3, step: 0.005, default: 0.09 },
  ],
  fragment: `
    uniform float u_scale, u_speed, u_lines, u_thickness;
    void main(){
      vec2 uv = gl_FragCoord.xy / u_resolution;
      vec2 asp = vec2(u_resolution.x / u_resolution.y, 1.0);
      vec2 p = (uv - 0.5) * asp;
      vec2 loop = vec2(cos(TAU*u_phase), sin(TAU*u_phase)) * u_speed;
      float hgt = fbm(vec3(p * u_scale + loop, 0.0));
      float bands = hgt * u_lines;
      float f = fract(bands);
      float d = min(f, 1.0 - f);                  // distance to nearest contour
      float line = smoothstep(u_thickness, 0.0, d);
      vec3 base = palette(clamp(hgt * 0.5 + 0.5, 0.0, 1.0)) * 0.5;
      vec3 lineCol = palette(1.0);
      vec3 col = mix(base, lineCol, line);
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};
