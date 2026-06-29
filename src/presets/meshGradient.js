// Mesh Gradient — soft drifting color blobs (metaball-style blend).
export default {
  id: 'mesh',
  name: 'Mesh Gradient',
  category: 'Gradient',
  desc: 'Soft drifting color fields',
  kind: 'shader',
  thumb: 'radial-gradient(circle at 30% 30%,#ff5c8a,transparent 50%),radial-gradient(circle at 70% 60%,#6d5efc,#00d4ff)',
  params: [
    { type: 'palette', key: 'palette', label: 'Palette',
      default: ['#1a0b2e', '#6d5efc', '#00d4ff', '#ff5c8a', '#ffd16b'] },
    { type: 'range', key: 'blobs', label: 'Blobs', min: 2, max: 6, step: 1, default: 5 },
    { type: 'range', key: 'softness', label: 'Softness', min: 0.2, max: 1.2, step: 0.01, default: 0.55 },
    { type: 'range', key: 'cycles', label: 'Drift speed', min: 1, max: 3, step: 1, default: 1 },
    { type: 'range', key: 'radius', label: 'Spread', min: 0.15, max: 0.55, step: 0.01, default: 0.34 },
  ],
  fragment: `
    uniform float u_blobs, u_softness, u_cycles, u_radius;
    void main(){
      vec2 uv = gl_FragCoord.xy / u_resolution;
      vec2 asp = vec2(u_resolution.x / u_resolution.y, 1.0);
      vec2 p = (uv - 0.5) * asp;
      vec3 col = vec3(0.0);
      float wsum = 0.0;
      for (int i = 0; i < 6; i++){
        if (float(i) >= u_blobs) break;
        float fi = float(i);
        float a = TAU * u_phase * u_cycles + fi * 1.7;
        vec2 c = u_radius * asp * vec2(cos(a + fi), sin(a * 1.3 + fi * 2.0));
        float d = length(p - c);
        float w = exp(-d * d / (u_softness * u_softness));
        col += palette(fract(fi / max(u_blobs, 1.0) + 0.04)) * w;
        wsum += w;
      }
      col /= max(wsum, 0.0001);
      col += (dither(gl_FragCoord.xy) - 0.5) * 0.02;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};
