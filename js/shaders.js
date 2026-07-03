// Procedural shader families. Each family provides a GLSL `scene()` body that is
// inserted into the shared fragment template. All families share one uniform
// schema so any preset can drive any family.

export const VERT_SRC = `#version 300 es
layout(location=0) in vec2 a_pos;
void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }`;

const HELPERS = `
float hash11(float p){ p = fract(p*0.1031); p*=p+33.33; p*=p+p; return fract(p); }
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*vec3(0.1031,0.1030,0.0973)); p3 += dot(p3,p3.yzx+33.33); return fract((p3.xx+p3.yz)*p3.zy); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash21(i), hash21(i+vec2(1.0,0.0)), u.x),
             mix(hash21(i+vec2(0.0,1.0)), hash21(i+vec2(1.0,1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for(int i=0;i<5;i++){ v += a*vnoise(p); p = m*p; a *= 0.5; }
  return v;
}
mat2 rot2(float a){ float c = cos(a), s = sin(a); return mat2(c,-s,s,c); }
`;

export function buildFragment(sceneBody){
  return `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec3 u_colA;
uniform vec3 u_colB;
uniform vec3 u_colC;
uniform float u_speed;
uniform float u_scale;
uniform float u_density;
uniform float u_intensity;
uniform float u_angle;
uniform float u_grain;
uniform float u_vignette;
uniform float u_saturation;
uniform float u_brightness;
out vec4 fragColor;
${HELPERS}
${sceneBody}
void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = (gl_FragCoord.xy - 0.5*u_res) / u_res.y;
  float t = u_time * u_speed;
  vec3 col = scene(uv, p, t);
  float g = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(g), col, u_saturation);
  col *= u_brightness;
  col *= max(1.0 - u_vignette * dot(p,p) * 1.6, 0.0);
  col += (hash21(gl_FragCoord.xy + vec2(fract(u_time*0.617)*100.0, fract(u_time*0.833)*100.0)) - 0.5) * u_grain;
  fragColor = vec4(max(col, 0.0), 1.0);
}`;
}

export const FAMILIES = {

  nebula: {
    name: 'Nebula', icon: '🌌',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  vec2 q = p * (2.0*u_scale);
  q *= rot2(u_angle + t*0.02);
  float f1 = fbm(q + vec2(t*0.06, -t*0.03));
  float f2 = fbm(q*1.7 - vec2(t*0.04, t*0.05) + 4.0*f1);
  vec3 col = mix(u_colA*0.35, u_colB, smoothstep(0.2, 0.85, f1));
  col = mix(col, u_colC, smoothstep(0.45, 0.95, f2)*0.85);
  col *= 0.35 + 1.2*f2*u_intensity;
  vec2 gpos = p*46.0;
  vec2 id = floor(gpos); vec2 gv = fract(gpos)-0.5;
  vec2 o = (hash22(id)-0.5)*0.8;
  float d = length(gv-o);
  float star = smoothstep(0.08, 0.0, d) * step(1.0-u_density*0.25, hash21(id*1.71));
  star *= 0.55 + 0.45*sin(t*3.0 + hash21(id)*6.2832);
  col += star * vec3(1.0) * 1.3;
  return col;
}`
  },

  starfield: {
    name: 'Starfield', icon: '✨',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  vec3 col = mix(u_colA*0.5, u_colA*0.12, uv.y);
  col += u_colB * fbm(p*2.0 + vec2(t*0.01, 0.0)) * 0.22;
  vec2 dir = vec2(cos(u_angle), sin(u_angle));
  for(float i=0.0; i<4.0; i++){
    float depth = (i+1.0)/4.0;
    float sc = mix(10.0, 42.0, depth) * u_scale;
    vec2 q = p*sc + dir*t*(0.6 + depth*2.2)*3.0;
    vec2 id = floor(q); vec2 gv = fract(q)-0.5;
    vec2 o = (hash22(id + i*17.0)-0.5)*0.85;
    float d = length(gv-o);
    float keep = step(1.0-u_density*0.55, hash21(id*2.3 + i));
    float size = mix(0.14, 0.05, depth) * (0.5+0.5*hash21(id*3.7));
    float tw = 0.6 + 0.4*sin(t*4.0 + hash21(id)*20.0);
    col += mix(u_colB, u_colC, hash21(id*5.1)) * smoothstep(size, 0.0, d) * keep * tw * mix(1.2, 0.45, depth) * u_intensity;
  }
  return col;
}`
  },

  aurora: {
    name: 'Aurora', icon: '🌠',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  vec3 col = mix(u_colA*0.45, u_colA*0.05, uv.y);
  vec2 gpos = p*38.0;
  vec2 id = floor(gpos); vec2 gv = fract(gpos)-0.5;
  float sd = length(gv-(hash22(id)-0.5)*0.8);
  col += vec3(1.0) * smoothstep(0.07,0.0,sd) * step(0.93, hash21(id*1.3)) * 0.8;
  vec3 acc = vec3(0.0);
  for(float i=0.0; i<4.0; i++){
    float f = fbm(vec2(p.x*1.4*u_scale + i*7.31 + t*0.16, t*0.09 + i*3.0));
    float center = -0.25 + f*0.85 + i*0.06;
    float d = abs(p.y - center*0.62 - 0.06*sin(p.x*3.0 + t*0.7 + i));
    float glow = exp(-d*d*(26.0+i*8.0)) * (0.55 + 0.45*sin(i*1.7 + t*0.33));
    acc += glow * mix(u_colB, u_colC, i/3.0);
  }
  col += acc * u_intensity * (0.4 + u_density*0.8);
  return col;
}`
  },

  cloudsky: {
    name: 'Sky & Clouds', icon: '☁️',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  vec3 sky = mix(u_colB, u_colA, pow(clamp(uv.y,0.0,1.0), 0.8));
  vec2 sunPos = vec2(cos(u_angle), sin(u_angle))*0.55;
  float sd = length(p-sunPos);
  sky += u_colC * exp(-sd*3.5) * u_intensity * 0.9;
  sky += u_colC * exp(-sd*22.0) * u_intensity * 1.6;
  vec2 q = vec2(p.x*1.1, p.y*2.6) * u_scale + vec2(t*0.05, t*0.008);
  float c = fbm(q*2.2 + fbm(q*4.0)*0.6);
  float cov = smoothstep(0.95-u_density*0.75, 1.15, c+0.28);
  float lit = fbm(q*2.2 + vec2(0.06,0.1));
  vec3 cloudCol = mix(u_colB*0.75, mix(u_colC,vec3(1.0),0.4), clamp(lit*1.4,0.0,1.0));
  return mix(sky, cloudCol, cov*0.82);
}`
  },

  gradientflow: {
    name: 'Gradient Flow', icon: '🎨',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  vec3 col = u_colA;
  float s = (2.6/max(u_scale,0.15));
  vec2 c1 = vec2(sin(t*0.31), cos(t*0.23))*0.5;
  vec2 c2 = vec2(sin(t*0.17+2.1), cos(t*0.29+1.3))*0.55;
  vec2 c3 = vec2(sin(t*0.23+4.2), cos(t*0.13+3.1))*0.5;
  vec2 c4 = vec2(sin(t*0.11+1.0), cos(t*0.19+5.0))*0.6;
  col = mix(col, u_colB, exp(-dot(p-c1,p-c1)*s));
  col = mix(col, u_colC, exp(-dot(p-c2,p-c2)*s*1.2));
  col = mix(col, u_colB*1.35, exp(-dot(p-c3,p-c3)*s*1.4)*0.75);
  col = mix(col, mix(u_colA,u_colC,0.5)*1.2, exp(-dot(p-c4,p-c4)*s*1.1)*0.6*u_intensity);
  col += fbm(p*3.0*u_scale + t*0.05) * 0.05 * u_colC;
  return col;
}`
  },

  silk: {
    name: 'Flowing Silk', icon: '🎗️',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  vec2 q = rot2(u_angle) * p * u_scale;
  float n = fbm(q*1.5 + vec2(t*0.08, t*0.05));
  float v  = sin(q.x*2.2 + n*5.5 + t*0.45) * 0.5 + 0.5;
  float v2 = sin(q.x*3.1 - q.y*2.2 + n*7.0 - t*0.32) * 0.5 + 0.5;
  float v3 = sin((q.x+q.y)*1.4 + n*4.0 + t*0.2) * 0.5 + 0.5;
  vec3 col = mix(u_colA, u_colB, v);
  col = mix(col, u_colC, v2*0.5);
  col = mix(col, u_colB*0.6, (1.0-v3)*0.35);
  float spec = pow(v, 14.0) + pow(v2, 18.0)*0.8;
  col += u_colC * spec * u_intensity * 0.9;
  return col;
}`
  },

  particles: {
    name: 'Particle Dust', icon: '🌟',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  vec3 col = mix(u_colA*0.85, u_colA*0.3, length(p)*0.9);
  vec2 dir = vec2(cos(u_angle), sin(u_angle));
  vec3 acc = vec3(0.0);
  for(float i=0.0; i<3.0; i++){
    float sc = mix(5.0, 18.0, i/2.0) * u_scale;
    vec2 q = p*sc - dir*t*(1.3 - i*0.32);
    q.x += sin(t*0.4 + i*2.1)*0.35;
    vec2 id = floor(q); vec2 gv = fract(q)-0.5;
    vec2 o = (hash22(id + i*31.0)-0.5)*0.85;
    o += 0.13*vec2(sin(t*0.9+hash21(id)*6.2832), cos(t*1.2+hash21(id.yx)*6.2832));
    float d = length(gv-o);
    float keep = step(1.0-u_density*0.75, hash21(id+7.7));
    float size = mix(0.03, 0.11, hash21(id*3.13)) * (1.5 - i*0.34);
    float tw = 0.55 + 0.45*sin(t*2.2 + hash21(id)*20.0);
    acc += mix(u_colB, u_colC, hash21(id*5.3)) * smoothstep(size, 0.0, d) * keep * tw / (1.0+i*0.8);
  }
  col += acc * u_intensity * 1.7;
  return col;
}`
  },

  bokeh: {
    name: 'Bokeh Lights', icon: '💫',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  vec3 col = mix(u_colA, u_colA*0.4, uv.y);
  vec2 dir = vec2(cos(u_angle), sin(u_angle));
  vec3 acc = vec3(0.0);
  for(float i=0.0; i<4.0; i++){
    float sc = mix(2.2, 6.5, i/3.0) * u_scale;
    vec2 q = p*sc + dir*t*(0.12 + i*0.05) + i*13.7;
    q.y += sin(t*0.3 + i)*0.1;
    vec2 id = floor(q); vec2 gv = fract(q)-0.5;
    vec2 o = (hash22(id + i*57.0)-0.5)*0.7;
    float d = length(gv-o);
    float keep = step(1.0-u_density*0.65, hash21(id*1.9 + i));
    float r = mix(0.12, 0.34, hash21(id*4.7));
    float disc = smoothstep(r, r*0.82, d);
    float ring = smoothstep(r*0.55, r*0.95, d);
    float alpha = disc * (0.35 + 0.55*ring);
    float pulse = 0.7 + 0.3*sin(t*0.8 + hash21(id)*6.2832);
    acc += mix(u_colB, u_colC, hash21(id*6.1)) * alpha * pulse * mix(1.0, 0.4, i/3.0);
  }
  col += acc * u_intensity * 0.95;
  return col;
}`
  },

  fireworks: {
    name: 'Fireworks', icon: '🎆',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  vec3 col = mix(u_colA*0.55, u_colA*0.08, uv.y);
  col += u_colB * exp(-(p.y+0.55)*(p.y+0.55)*8.0) * 0.15;
  vec3 acc = vec3(0.0);
  float T = t*0.42;
  for(float i=0.0; i<3.0; i++){
    float cyc = floor(T + i*0.37);
    float ft = fract(T + i*0.37);
    vec2 center = (hash22(vec2(cyc*1.13, i*13.7))-0.5) * vec2(1.5, 0.7) + vec2(0.0, 0.12);
    vec3 fcol = mix(u_colB, u_colC, hash21(vec2(cyc*3.1, i)));
    float radius = (0.28 + 0.22*hash21(vec2(cyc, i*2.0))) * u_scale;
    for(float j=0.0; j<40.0; j++){
      if(j >= 14.0 + u_density*26.0) break;
      float ang = j*0.61803*6.2832 + hash21(vec2(cyc,j))*0.3;
      float spd = 0.55 + 0.45*hash21(vec2(cyc, j*2.7));
      float ease = 1.0 - pow(1.0-ft, 2.6);
      vec2 sp = center + vec2(cos(ang), sin(ang)) * radius * spd * ease;
      sp.y -= 0.22*ft*ft;
      float d2 = dot(p-sp, p-sp);
      acc += fcol * exp(-d2*(2600.0 + ft*2200.0)) * (1.0-ft) * 1.9;
    }
    // launch trail
    float lt = ft*3.0;
    if(lt < 1.0){
      vec2 lp = mix(vec2(center.x, -0.6), center, lt);
      acc += fcol * exp(-dot(p-lp,p-lp)*4000.0) * 1.2;
    }
  }
  col += acc * u_intensity;
  return col;
}`
  },

  rays: {
    name: 'Light Rays', icon: '🔆',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  vec2 src = vec2(cos(u_angle), sin(u_angle)) * 0.85;
  vec2 d = p - src;
  float ang = atan(d.y, d.x);
  float r = length(d);
  float rays = pow(0.5+0.5*sin(ang*(9.0*u_scale) + t*0.4 + fbm(vec2(ang*2.5, t*0.15))*3.0), 3.0);
  rays += 0.6*pow(0.5+0.5*sin(ang*(15.0*u_scale) - t*0.28 + 2.0), 5.0);
  rays *= 0.4 + u_density*0.9;
  float fall = exp(-r*1.1);
  vec3 col = u_colA * (0.6 - uv.y*0.25);
  col += mix(u_colB, u_colC, 0.5+0.5*sin(ang*2.0+t*0.2)) * rays * fall * u_intensity * 1.5;
  col += u_colC * exp(-r*6.0) * u_intensity * 0.9;
  col += u_colB * fbm(p*2.2 + t*0.05) * 0.14;
  return col;
}`
  },

  tunnel: {
    name: 'Neon Tunnel', icon: '🌀',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  float r = length(p) + 1e-4;
  float a = atan(p.y, p.x) + u_angle + t*0.12;
  float z = 0.35/r + t*1.6;
  float stripes = sin(z*3.2*u_scale)*0.5+0.5;
  float segN = floor(5.0 + u_density*11.0);
  float seg = sin(a*segN + sin(z*0.5)*1.2)*0.5+0.5;
  vec3 col = mix(u_colA*0.7, u_colB, stripes);
  col = mix(col, u_colC, pow(seg*stripes, 2.0)*0.85);
  col += u_colC * pow(stripes*seg, 8.0) * u_intensity * 1.6 * smoothstep(0.06, 0.3, r);
  col *= smoothstep(0.0, 0.5, r);
  col *= 0.35 + 0.65*exp(-r*0.55);
  col += u_colB * exp(-r*4.0) * 0.35;
  return col;
}`
  },

  retrogrid: {
    name: 'Retro Grid', icon: '🕹️',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  float horizon = 0.02;
  vec3 col = mix(u_colB*0.55, u_colA, clamp((p.y-horizon)*1.8+0.15, 0.0, 1.0));
  // stars
  vec2 sid = floor(p*44.0); float sd0 = length(fract(p*44.0)-0.5-(hash22(sid)-0.5)*0.7);
  col += vec3(1.0)*smoothstep(0.06,0.0,sd0)*step(0.94,hash21(sid*1.7))*step(horizon, p.y)*0.8;
  // sun
  vec2 sunP = p - vec2(0.0, horizon+0.28);
  float sr = length(sunP);
  float sun = smoothstep(0.26, 0.25, sr);
  sun *= smoothstep(0.0, 0.02, sin((sunP.y+ t*0.02)*90.0) + (sunP.y+0.1)*8.0);
  col = mix(col, mix(u_colC, u_colB, clamp(-sunP.y*4.0+0.5,0.0,1.0)), sun*step(horizon, p.y));
  col += u_colC * exp(-sr*4.5) * 0.5 * u_intensity;
  if(p.y < horizon){
    float z = horizon - p.y;
    float wz = 1.0/(z*4.0);
    vec2 g = vec2(p.x*wz*2.2, wz + t*2.2) * (1.6*u_scale);
    vec2 f = abs(fract(g)-0.5);
    float lw = 0.04 + z*0.02;
    float line = smoothstep(0.5-lw, 0.5, max(f.x, f.y));
    float fade = smoothstep(0.0, 0.22, z);
    vec3 floorCol = u_colA*0.5 + u_colB*line*1.6*fade*u_intensity;
    floorCol += u_colC*line*fade*0.5;
    col = mix(col, floorCol, smoothstep(horizon, horizon-0.01, p.y));
    col += u_colC * exp(-z*9.0) * 0.55;
  }
  return col;
}`
  },

  techlines: {
    name: 'Data Streams', icon: '📡',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  vec2 q = rot2(u_angle) * p;
  vec3 col = mix(u_colA*0.8, u_colA*0.25, length(p));
  // faint grid
  vec2 gg = abs(fract(q*7.0*u_scale)-0.5);
  col += u_colB * smoothstep(0.48, 0.5, max(gg.x, gg.y)) * 0.12;
  // scan band
  float scan = exp(-pow((q.y - sin(t*0.24)*0.4)*6.0, 2.0));
  col += u_colB * scan * 0.1;
  vec3 acc = vec3(0.0);
  for(float i=0.0; i<28.0; i++){
    if(i >= 8.0 + u_density*20.0) break;
    float lane = (hash11(i*7.31)-0.5)*1.7;
    float dirn = hash11(i*3.17) > 0.5 ? 1.0 : -1.0;
    float spd = (0.25 + hash11(i*5.71)*0.6) * dirn;
    float x = fract(hash11(i*9.7) + t*0.16*spd)*3.4 - 1.7;
    float len = 0.18 + 0.5*hash11(i*5.93);
    float head = (q.x - x)*dirn;
    float body = smoothstep(-len, -len*0.05, head) * step(head, 0.0);
    float dy = q.y - lane;
    float glow = exp(-dy*dy*5200.0) * body;
    float headGlow = exp(-(head*head*900.0 + dy*dy*3200.0));
    acc += mix(u_colB, u_colC, hash11(i*2.09)) * (glow*0.8 + headGlow*1.4);
  }
  col += acc * u_intensity;
  return col;
}`
  },

  liquid: {
    name: 'Liquid Marble', icon: '🫧',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  vec2 q0 = rot2(u_angle) * p * u_scale * 2.1;
  vec2 q = vec2(fbm(q0 + t*0.1), fbm(q0 + vec2(5.2,1.3) - t*0.08));
  vec2 r = vec2(fbm(q0 + 3.6*q + vec2(1.7,9.2) + t*0.12), fbm(q0 + 3.6*q + vec2(8.3,2.8) - t*0.1));
  float f = fbm(q0 + 3.8*r);
  vec3 col = mix(u_colA, u_colB, clamp(f*1.9, 0.0, 1.0));
  col = mix(col, u_colC, clamp(length(q)*1.1, 0.0, 1.0)*0.65);
  col = mix(col, u_colC*1.25, pow(f, 3.0)*u_intensity);
  col += u_colB * pow(clamp(r.x,0.0,1.0), 4.0) * 0.4;
  return col;
}`
  },

  waves: {
    name: 'Wave Lines', icon: '🌊',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  vec3 col = mix(u_colA*0.75, u_colA*0.2, uv.y);
  vec2 q = rot2(u_angle) * p;
  vec3 acc = vec3(0.0);
  for(float i=0.0; i<14.0; i++){
    if(i >= 4.0 + u_density*10.0) break;
    float ph = i*0.45;
    float y = sin(q.x*(1.6*u_scale) + t*0.55 + ph)*0.22
            + sin(q.x*(2.7*u_scale) - t*0.4 + ph*2.0)*0.13
            + (i-6.0)*0.075;
    float d = abs(q.y - y);
    acc += mix(u_colB, u_colC, i/13.0) * exp(-d*d*700.0) * 0.85;
    acc += mix(u_colB, u_colC, i/13.0) * exp(-d*d*60.0) * 0.12;
  }
  col += acc * u_intensity;
  return col;
}`
  },

  gyroid: {
    name: '3D Gyroid', icon: '🧊',
    glsl: `
float gT;
float map(vec3 q){
  // carve an empty cylinder along the camera axis so the fly-through never
  // starts inside the surface
  float tunnel = 0.55 - length(q.xy);
  q.z -= gT*0.55;
  q.xy *= rot2(gT*0.06 + u_angle);
  vec3 s = q * (1.4*u_scale);
  float g = dot(sin(s), cos(s.yzx));
  float shell = (abs(g) - 0.45) / (1.4*u_scale) * 0.62;
  return max(shell, tunnel);
}
vec3 scene(vec2 uv, vec2 p, float t){
  gT = t;
  vec3 ro = vec3(0.0, 0.0, 2.6);
  vec3 rd = normalize(vec3(p, -1.15));
  float dist = 0.0; float d;
  for(int i=0;i<72;i++){
    d = map(ro + rd*dist);
    if(d < 0.003 || dist > 16.0) break;
    dist += d*0.85;
  }
  vec3 col = u_colA*0.4;
  if(dist < 16.0){
    vec3 pos = ro + rd*dist;
    vec2 e = vec2(0.012, 0.0);
    vec3 n = normalize(vec3(map(pos+e.xyy)-map(pos-e.xyy),
                            map(pos+e.yxy)-map(pos-e.yxy),
                            map(pos+e.yyx)-map(pos-e.yyx)));
    float diff = max(dot(n, normalize(vec3(0.5,0.8,0.4))), 0.0);
    float fres = pow(1.0-max(dot(n,-rd),0.0), 3.0);
    vec3 base = mix(u_colB, u_colC, 0.5+0.5*sin(pos.z*0.6 + t*0.2));
    col = base*(0.14+diff*0.75) + u_colC*fres*u_intensity*0.9;
    float fog = exp(-dist*0.18);
    col = mix(u_colA*0.4, col, fog);
  }
  col += u_colB * 0.08;
  return col;
}`
  },

  kaleido: {
    name: 'Kaleidoscope', icon: '🔮',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  float n = floor(4.0 + u_density*8.0);
  float a = atan(p.y, p.x) + u_angle + t*0.06;
  float r = length(p);
  a = mod(a, 6.2832/n);
  a = abs(a - 3.1416/n);
  vec2 q = vec2(cos(a), sin(a)) * r * u_scale * 2.2;
  float f1 = fbm(q*2.0 + t*0.16);
  float f2 = fbm(q*3.4 - t*0.11 + f1*2.2);
  vec3 col = mix(u_colA, u_colB, clamp(f1*1.7, 0.0, 1.0));
  col = mix(col, u_colC, pow(f2, 2.0)*1.35);
  col += u_colC * pow(f2, 5.0) * u_intensity * 2.0;
  col *= smoothstep(1.35, 0.15, r) + 0.25;
  return col;
}`
  },

  smoke: {
    name: 'Smoke & Ink', icon: '💨',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  vec2 q = rot2(u_angle) * p * u_scale * 1.6;
  float f = fbm(q*1.5 + vec2(0.0,-t*0.12) + fbm(q*2.8 + vec2(t*0.04,-t*0.07))*1.6);
  f = pow(clamp(f,0.0,1.0), 1.5);
  vec3 col = mix(u_colA*0.35, u_colB, smoothstep(0.12, 0.9, f));
  col = mix(col, u_colC, smoothstep(0.55, 1.0, f)*0.6*u_intensity);
  float wisps = fbm(q*3.5 - vec2(0.0, t*0.2));
  col += u_colC * pow(wisps, 5.0) * 0.35 * u_density;
  return col;
}`
  },

  orbs: {
    name: 'Floating Lanterns', icon: '🏮',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  vec3 col = mix(u_colA*0.9, u_colA*0.25, uv.y);
  col += u_colB * fbm(p*2.0 + t*0.02) * 0.1;
  vec2 dir = vec2(cos(u_angle), sin(u_angle));
  vec3 acc = vec3(0.0);
  for(float i=0.0; i<3.0; i++){
    float sc = mix(1.8, 4.5, i/2.0) * u_scale;
    vec2 q = p*sc - dir*t*(0.28 - i*0.06);
    q.x += sin(t*0.25 + i*2.0)*0.15;
    vec2 id = floor(q); vec2 gv = fract(q)-0.5;
    vec2 o = (hash22(id + i*41.0)-0.5)*0.6;
    o.x += 0.1*sin(t*0.6 + hash21(id)*6.2832);
    float d = length(gv-o);
    float keep = step(1.0-u_density*0.55, hash21(id*2.7 + i));
    float r = mix(0.05, 0.11, hash21(id*4.3));
    float flick = 0.75 + 0.25*sin(t*3.0 + hash21(id)*20.0);
    vec3 oc = mix(u_colB, u_colC, hash21(id*6.7));
    acc += oc * smoothstep(r, r*0.4, d) * keep * flick * 1.2;
    acc += oc * exp(-d*d/(r*r*14.0)) * smoothstep(0.5, 0.28, d) * keep * flick * 0.5;
  }
  col += acc * u_intensity / 1.4;
  return col;
}`
  },

  beams: {
    name: 'Stage Beams', icon: '🎛️',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  vec3 col = u_colA * 0.35 * (1.0 - uv.y*0.4);
  col += u_colA * fbm(p*2.4 + t*0.07) * 0.3;
  vec3 acc = vec3(0.0);
  for(float i=0.0; i<8.0; i++){
    if(i >= 2.0 + u_density*6.0) break;
    float side = mod(i,2.0) < 1.0 ? -1.0 : 1.0;
    vec2 src = vec2(side*(0.45 + 0.35*hash11(i*3.3)), -0.58);
    float baseAng = 1.5708 - side*0.35;
    float sweep = sin(t*(0.45 + 0.11*i) + i*2.13) * 0.55;
    float ang = baseAng + sweep + u_angle*0.25;
    vec2 bd = vec2(cos(ang), sin(ang));
    vec2 rel = p - src;
    float along = dot(rel, bd);
    float perp = abs(dot(rel, vec2(-bd.y, bd.x)));
    float width = (0.022 + 0.075*along) * u_scale;
    float beam = exp(-(perp*perp)/(width*width)) * smoothstep(0.0, 0.06, along) * exp(-along*0.5);
    float pulse = 0.75 + 0.25*sin(t*2.0 + i*1.7);
    acc += mix(u_colB, u_colC, hash11(i*1.19)) * beam * pulse * 1.9;
    acc += mix(u_colB, u_colC, hash11(i*1.19)) * exp(-dot(rel,rel)*45.0) * 0.7;
  }
  col += u_colB * exp(-(p.y+0.62)*(p.y+0.62)*10.0) * 0.4;
  col += acc * u_intensity * 1.1;
  return col;
}`
  },

  plasma: {
    name: 'Plasma', icon: '⚡',
    glsl: `
vec3 scene(vec2 uv, vec2 p, float t){
  vec2 q = rot2(u_angle) * p * u_scale * 3.0;
  float v = sin(q.x + t) + sin(q.y + t*1.3) + sin(q.x+q.y + t*0.7) + sin(length(q)*2.0 - t*1.6);
  v *= 0.25;
  vec3 col = mix(u_colA, u_colB, 0.5+0.5*sin(v*3.1416));
  col = mix(col, u_colC, (0.5+0.5*cos(v*3.1416 + t*0.3))*0.7);
  col += u_colC * pow(0.5+0.5*sin(v*6.2832 + t), 4.0) * u_intensity * 0.55;
  col *= 0.75 + 0.25*u_density + 0.15;
  return col;
}`
  }
};
