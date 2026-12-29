/* 《九歌·玄籁》WebGL 连续场域渲染器 */
(function (global) {
  'use strict';
  var JG = global.JG = global.JG || {};

  var VERT = [
    'attribute vec2 aPos;',
    'void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }'
  ].join('\n');

  var FRAG = [
    'precision highp float;',
    'uniform vec2 uRes;',
    'uniform float uTime;',
    'uniform vec2 uMouse;',
    'uniform float uMouseVel;',
    'uniform float uScroll;',
    'uniform float uCamPush;',
    'uniform vec2 uClick;',
    'uniform float uClickT;',
    'uniform float uReveal;',
    'uniform vec3 uColA;',
    'uniform vec3 uColB;',
    'uniform vec3 uAccent;',
    'uniform float uStars;',
    'uniform float uNebula;',
    'uniform float uFog;',
    'uniform float uSun;',
    'uniform float uSunY;',
    'uniform float uWater;',
    'uniform float uMountain;',
    'uniform float uVortex;',
    'uniform float uTracks;',
    'uniform float uOrbit;',
    'uniform float uGrow;',
    'uniform float uFracture;',
    'uniform float uPhoenix;',
    'uniform float uGlow;',
    'uniform float uRain;',
    'uniform float uSplit;',
    'uniform float uExposure;',

    'const vec3 GOLD = vec3(0.96, 0.82, 0.58);',
    'const vec3 JADE = vec3(0.85, 0.86, 0.81);',
    'const vec3 VERMILION = vec3(0.72, 0.28, 0.21);',
    'const vec3 ORCHID = vec3(0.42, 0.58, 0.48);',
    'const vec3 CYAN = vec3(0.48, 0.72, 0.74);',

    'float hash21(vec2 p){',
    '  p = fract(p * vec2(123.34, 456.21));',
    '  p += dot(p, p + 45.32);',
    '  return fract(p.x * p.y);',
    '}',
    'float hash11(float p){ return fract(sin(p*127.1)*43758.5453); }',
    'float vnoise(vec2 p){',
    '  vec2 i = floor(p), f = fract(p);',
    '  vec2 u = f*f*(3.0-2.0*f);',
    '  return mix(mix(hash21(i), hash21(i+vec2(1.0,0.0)), u.x),',
    '             mix(hash21(i+vec2(0.0,1.0)), hash21(i+vec2(1.0,1.0)), u.x), u.y);',
    '}',
    'float fbm(vec2 p){',
    '  float v = 0.0, a = 0.5;',
    '  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);',
    '  for(int i=0;i<5;i++){ v += a * vnoise(p); p = rot * p * 2.02 + 13.1; a *= 0.5; }',
    '  return v;',
    '}',
    'float fbm3(vec2 p){',
    '  float v = 0.0, a = 0.5;',
    '  for(int i=0;i<3;i++){ v += a * vnoise(p); p = p * 2.03 + 7.7; a *= 0.5; }',
    '  return v;',
    '}',
    'float ridge1(float x, float seed){',
    '  float v = 0.0, a = 0.55, f = 1.0;',
    '  for(int i=0;i<5;i++){',
    '    float n = vnoise(vec2(x*f, seed));',
    '    v += a * (1.0 - abs(n*2.0 - 1.0));',
    '    f *= 2.07; a *= 0.5;',
    '  }',
    '  return v;',
    '}',

    'float starLayer(vec2 p, float scale, float seed, float t, float density){',
    '  vec2 g = p * scale;',
    '  vec2 id = floor(g);',
    '  vec2 f = fract(g) - 0.5;',
    '  float h = hash21(id + seed);',
    '  if(h < density) return 0.0;',
    '  vec2 off = vec2(hash21(id + seed + 3.1), hash21(id + seed + 7.7)) - 0.5;',
    '  float d = length(f - off * 0.68);',
    '  float core = 1.0 - smoothstep(0.0, 0.052, d);',
    '  float halo = exp(-d * 22.0) * 0.16;',
    '  float tw = 0.72 + 0.28 * sin(t * 1.4 + h * 90.0);',
    '  return (core + halo) * pow((h - density) / (1.0 - density), 1.4) * 2.4 * tw;',
    '}',

    // 主天光与星云
    'vec3 renderSky(vec2 p, float t){',
    '  float grad = smoothstep(-0.62, 0.62, p.y);',
    '  vec3 col = mix(uColA, uColB, grad * 0.85);',
    '  float horizon = exp(-pow((p.y + 0.04) * 2.4, 2.0));',
    '  col += uColB * horizon * 0.32;',
    '  // 星云 domain warp',
    '  vec2 q = vec2(fbm(p*1.35 + vec2(t*0.008, -t*0.005)), fbm(p*1.35 + vec2(5.2, 1.3) - t*0.006));',
    '  vec2 r = vec2(fbm(p*1.75 + 1.7*q + vec2(1.7, 9.2)), fbm(p*1.75 + 1.7*q + vec2(8.3, 2.8)));',
    '  float n = fbm(p*1.5 + 1.5*r);',
    '  float filament = pow(smoothstep(0.34, 0.82, n), 1.8);',
    '  float mask = exp(-dot(p*vec2(0.75, 1.15), p*vec2(0.75, 1.15)) * 1.15);',
    '  col += mix(uColB * 1.35, uAccent * 0.55, 0.35) * filament * uNebula * mask * 0.95;',
    '  // 极淡银河带',
    '  float band = exp(-pow((p.y - 0.12 - p.x*0.28) * 4.5, 2.0));',
    '  col += uAccent * band * filament * uNebula * 0.16;',
    '  return col;',
    '}',

    // 星场（三层视差）
    'vec3 renderStars(vec2 p, float t){',
    '  vec2 par = uMouse * 0.018;',
    '  float s = 0.0;',
    '  s += starLayer(p + par * 0.4, 46.0, 1.7, t, 0.955) * 0.55;',
    '  s += starLayer(p + par * 0.9, 28.0, 9.3, t, 0.968) * 0.85;',
    '  s += starLayer(p + par * 1.6, 17.0, 21.1, t, 0.982) * 1.15;',
    '  // 星点微弱色温',
    '  vec3 tint = mix(JADE, vec3(0.72, 0.80, 0.92), 0.5 + 0.5*sin(p.x*5.0));',
    '  return tint * s * uStars * (1.0 - uFog * 0.55) * (1.0 - uWater * 0.35 * step(0.0, -p.y));',
    '}',

    // 星环 / 初始秩序
    'vec3 renderOrbit(vec2 p, float t){',
    '  vec2 c = vec2(0.0, 0.06) + uMouse * 0.025;',
    '  vec2 q = p - c;',
    '  q.y *= 1.32;',
    '  float r = length(q);',
    '  float a = atan(q.y, q.x);',
    '  float ring = 0.0;',
    '  ring += exp(-pow((r - 0.27) * 95.0, 2.0)) * 0.55;',
    '  ring += exp(-pow((r - 0.39) * 130.0, 2.0)) * 0.35;',
    '  ring += exp(-pow((r - 0.145) * 110.0, 2.0)) * 0.25;',
    '  float dots = pow(0.5 + 0.5*sin(a*42.0 + t*0.45 + r*8.0), 12.0);',
    '  ring += dots * exp(-pow((r - 0.33)*34.0, 2.0)) * 0.7;',
    '  float center = exp(-r*r*95.0) * 0.85;',
    '  float sweep = 0.65 + 0.35 * sin(a * 2.0 - t * 0.25);',
    '  return mix(JADE, uAccent, 0.5) * (ring * sweep + center) * uOrbit * uGlow;',
    '}',

    // 光轨 / 阴阳命轨
    'vec3 renderTracks(vec2 p, float t){',
    '  float x = p.x;',
    '  float seed = floor(uScroll * 13.0);',
    '  float k = 0.3 + 0.3 * sin(seed * 1.7);',
    '  float y1 = 0.26 * sin(x * 2.8 + k * 3.0 + t * 0.16) + 0.06 * sin(x * 7.2 - t * 0.3);',
    '  float y2 = -0.26 * sin(x * 2.8 + k * 3.0 + t * 0.16) - 0.06 * sin(x * 7.2 - t * 0.3);',
    '  float influence = exp(-pow(length(p - uMouse * 0.6) * 2.4, 2.0));',
    '  y1 += influence * uMouse.y * 0.08;',
    '  y2 -= influence * uMouse.y * 0.08;',
    '  float d1 = abs(p.y - y1), d2 = abs(p.y - y2);',
    '  float core1 = exp(-d1*d1*2200.0) * 0.9 + exp(-d1*d1*70.0) * 0.18;',
    '  float core2 = exp(-d2*d2*2200.0) * 0.9 + exp(-d2*d2*70.0) * 0.18;',
    '  float fade = 1.0 - smoothstep(0.12, 0.85, abs(x));',
    '  float broken = 1.0 - uFracture * (0.55 + 0.45 * sin(x * 38.0 + seed));',
    '  vec3 c1 = mix(JADE, CYAN, 0.35 + uSplit * 0.35);',
    '  vec3 c2 = mix(JADE, VERMILION, 0.28 + uSplit * 0.45);',
    '  float splitMix = 0.35 + 0.65 * uSplit;',
    '  return (c1 * core1 + c2 * core2 * splitMix) * fade * max(broken, 0.0) * uTracks * uGlow;',
    '}',

    // 日轮与体积天光
    'vec3 renderSun(vec2 p, float t){',
    '  vec2 sc = vec2(0.30 + uMouse.x * 0.06, uSunY - uMouse.y * 0.03);',
    '  float r = length(p - sc);',
    '  float disc = 1.0 - smoothstep(0.126, 0.135, r);',
    '  float halo = exp(-r * 4.6) * 0.34 + exp(-r * 13.0) * 0.22;',
    '  float angle = atan(p.y - sc.y, p.x - sc.x);',
    '  float rays = pow(0.5 + 0.5*sin(angle*13.0 + fbm(vec2(angle*2.0, t*0.08))*5.0), 5.0);',
    '  rays *= exp(-r * 3.0) * 0.17;',
    '  float corona = exp(-pow((r - 0.145) * 45.0, 2.0)) * 0.28;',
    '  vec3 col = mix(uAccent, GOLD, 0.55);',
    '  return (col * (disc * 0.72 + halo + corona) + GOLD * rays) * uSun * uGlow;',
    '}',

    // 体积云海
    'vec3 renderFog(vec2 p, float t){',
    '  float horizon = smoothstep(-0.5, -0.02, p.y) * (1.0 - smoothstep(-0.08, 0.48, p.y));',
    '  vec2 cp = vec2(p.x * 1.35 + uMouse.x * 0.09 + t * 0.011, p.y * 3.6 - t * 0.005);',
    '  float a = fbm(cp);',
    '  float b = fbm(cp * 1.9 + vec2(3.4, -t * 0.015));',
    '  float cloud = smoothstep(0.36, 0.78, a * 0.7 + b * 0.42);',
    '  float layer2 = smoothstep(0.42, 0.88, fbm(vec2(p.x*0.85 - t*0.007, p.y*5.4 + 4.2)));',
    '  float dens = (cloud * 0.85 + layer2 * 0.45) * horizon * uFog;',
    '  float lit = smoothstep(-0.28, 0.28, p.y);',
    '  vec3 fogCol = mix(uColB * 1.2, mix(vec3(0.66, 0.72, 0.71), uAccent, 0.35), lit * 0.78);',
    '  return fogCol * dens * 0.62;',
    '}',

    // 层叠山峦（大气透视）
    'vec3 renderMountains(vec2 p, float t){',
    '  vec3 sum = vec3(0.0);',
    '  for(int i=0;i<3;i++){',
    '    float fi = float(i);',
    '    float depth = fi / 2.0;',
    '    float shift = fi * 4.7;',
    '    float x = p.x * (0.7 + fi * 0.22) + uMouse.x * (0.02 + fi * 0.02) + shift;',
    '    float h = -0.20 + fi * 0.055 + ridge1(x, 1.3 + fi * 6.1) * (0.22 - fi * 0.045);',
    '    float mask = 1.0 - smoothstep(h - 0.006, h + 0.003, p.y);',
    '    float edge = exp(-pow((p.y - h) * 160.0, 2.0));',
    '    float base = -0.42;',
    '    mask *= smoothstep(base, base + 0.04, p.y);',
    '    vec3 mc = mix(uColB * 0.55, uColA * 0.78, depth);',
    '    mc = mix(mc, uAccent * 0.42, (1.0 - depth) * 0.18);',
    '    sum = mix(sum, mc, mask * 0.88);',
    '    sum += uAccent * edge * (0.10 - depth * 0.025) * (0.4 + uSun * 0.8);',
    '  }',
    '  return sum * uMountain;',
    '}',

    // 水域、倒影与涟漪
    'vec3 renderWater(vec2 p, float t){',
    '  float level = -0.14;',
    '  float below = 1.0 - smoothstep(level - 0.006, level + 0.004, p.y);',
    '  if(below < 0.001) return vec3(0.0);',
    '  float wy = level - p.y;',
    '  float wave = sin(wy * 58.0 - t * 1.35 + p.x * 6.0) * 0.004',
    '             + sin(wy * 31.0 + t * 0.8 - p.x * 9.0) * 0.003;',
    '  // 鼠标涟漪',
    '  float md = length(vec2((p.x - uMouse.x * 0.7) * 1.0, (p.y - level) * 3.2));',
    '  float rip = sin(md * 68.0 - t * 3.6) * exp(-md * 5.5) * 0.012;',
    '  vec2 rp = vec2(p.x + wave + rip, level + wy * 0.86);',
    '  vec3 refl = renderSky(rp, t) * 0.62 + renderSun(rp, t) * 0.45;',
    '  // 月光 / 天光倒影柱',
    '  float pillar = exp(-pow((p.x - 0.02 - uMouse.x * 0.06) * (7.5 - wy * 3.0), 2.0));',
    '  pillar *= exp(-wy * 1.6) * (0.6 + 0.4 * sin(wy * 90.0 - t * 2.0));',
    '  // 水平细光纹',
    '  float glint = pow(0.5 + 0.5 * sin(wy * 140.0 + fbm(vec2(p.x * 4.0, wy * 8.0)) * 6.0 - t * 1.4), 14.0);',
    '  glint *= exp(-wy * 2.2) * 0.35;',
    '  vec3 waterCol = mix(uColA * 0.85, uColB * 0.95, smoothstep(0.0, 0.45, wy));',
    '  vec3 col = mix(waterCol, refl, 0.55) + uAccent * (pillar * 0.55 + glint * 0.5);',
    '  // 双水域分离（湘夫人）',
    '  float gap = exp(-pow(p.x * 18.0, 2.0)) * uSplit * 0.55;',
    '  col *= 1.0 - gap;',
    '  float seam = uSplit * exp(-pow(p.x * 60.0, 2.0)) * 0.18;',
    '  return (col + uAccent * seam) * below * uWater;',
    '}',

    // 沧溟漩涡
    'vec3 renderVortex(vec2 p, float t){',
    '  vec2 c = vec2(uMouse.x * 0.14, 0.02 + uMouse.y * 0.1);',
    '  vec2 v = p - c;',
    '  float r = length(v);',
    '  float a = atan(v.y, v.x);',
    '  float sw = a + 2.6 / (r + 0.18) - t * 0.55;',
    '  float warp = fbm(vec2(sw * 0.8, r * 3.0 - t * 0.15));',
    '  float arms = pow(0.5 + 0.5 * sin(sw * 2.0 + warp * 2.4), 3.2);',
    '  float envelope = exp(-r * 2.4) * smoothstep(0.02, 0.14, r);',
    '  float abyss = (1.0 - smoothstep(0.0, 0.22, r)) * 0.35;',
    '  vec3 col = mix(CYAN, uAccent, 0.45) * arms * envelope * 0.95;',
    '  col += uAccent * exp(-pow((r - 0.09) * 28.0, 2.0)) * 0.25;',
    '  return (col - vec3(abyss * 0.15)) * uVortex * uGlow;',
    '}',

    // 生命光丝 / 幽兰生长
    'vec3 renderGrow(vec2 p, float t){',
    '  float h = hash11(floor(p.x * 26.0) + 3.0);',
    '  float x0 = (floor(p.x * 26.0) + 0.5) / 26.0;',
    '  float sway = sin(p.y * 7.0 + t * 0.5 + h * 12.0) * 0.018 * (p.y + 0.55);',
    '  float d = abs(p.x - x0 - sway);',
    '  float top = -0.42 + h * 0.62 * (0.75 + 0.25 * sin(t * 0.25 + h * 20.0));',
    '  float stem = exp(-d * d * 14000.0) * (1.0 - smoothstep(top - 0.05, top, p.y)) * smoothstep(-0.48, -0.38, p.y);',
    '  float leaf = exp(-pow((p.y - top) * 55.0, 2.0)) * exp(-pow((p.x - x0) * 22.0, 2.0));',
    '  float glow = exp(-d * d * 180.0) * (1.0 - smoothstep(top - 0.25, top + 0.06, p.y)) * 0.12;',
    '  vec3 col = mix(ORCHID, JADE, 0.5) * (stem * 0.75 + leaf * 0.9 + glow);',
    '  return col * uGrow * uGlow;',
    '}',

    // 凤鸟光迹（归寂）
    'vec3 renderPhoenix(vec2 p, float t){',
    '  float x = p.x;',
    '  float y = -0.30 + 0.36 * smoothstep(-0.65, 0.62, x) + 0.07 * sin(x * 4.2 + 0.5);',
    '  float d = abs(p.y - y);',
    '  float core = exp(-d * d * 2600.0) * 0.85;',
    '  float halo = exp(-d * d * 95.0) * 0.20;',
    '  float feather = 0.0;',
    '  for(int i=0;i<6;i++){',
    '    float fi = float(i);',
    '    float fx = -0.42 + fi * 0.16;',
    '    float fy = -0.30 + 0.36 * smoothstep(-0.65, 0.62, fx) + 0.07 * sin(fx * 4.2 + 0.5);',
    '    float len = 0.28 + 0.08 * sin(fi * 1.7 + t * 0.4);',
    '    float ang = 0.55 + fi * 0.12;',
    '    vec2 q = p - vec2(fx, fy);',
    '    float along = q.x * cos(ang) + q.y * sin(ang);',
    '    float perp = -q.x * sin(ang) + q.y * cos(ang);',
    '    float m = smoothstep(0.0, 0.05, along) * (1.0 - smoothstep(len - 0.08, len, along));',
    '    feather += exp(-perp * perp * 4000.0) * m * 0.26;',
    '  }',
    '  float head = exp(-pow(length(p - vec2(0.58, 0.06)) * 16.0, 2.0)) * 0.45;',
    '  vec3 col = mix(uAccent, GOLD, 0.35) * (core + halo + feather + head);',
    '  return col * uPhoenix * uGlow;',
    '}',

    // 国殇：断痕与余烬
    'vec3 renderFracture(vec2 p, float t){',
    '  float band = floor(p.y * 26.0);',
    '  float h = hash11(band * 3.7 + 11.0);',
    '  float shard = step(0.72, h) * exp(-pow((fract(p.y * 26.0) - 0.5) * 8.0, 2.0));',
    '  float ember = pow(max(0.0, vnoise(vec2(p.x * 40.0 + t * 0.06, p.y * 48.0)) - 0.64) * 2.8, 2.0);',
    '  float slash = exp(-pow((p.y - 0.06 - p.x * 0.22) * 180.0, 2.0)) * 0.45;',
    '  vec3 col = VERMILION * (shard * 0.08 + ember * 0.46 + slash * 0.50);',
    '  return col * uFracture * (0.55 + uReveal * 0.6);',
    '}',

    // 点击涟漪与气息光晕
    'vec3 renderTouch(vec2 p, float t){',
    '  float d = length(p - uClick);',
    '  float age = clamp(uClickT, 0.0, 1.0);',
    '  float ring = exp(-pow((d - age * 0.48) * 26.0, 2.0)) * (1.0 - age);',
    '  float core = exp(-d * d * 300.0) * (1.0 - age) * 0.35;',
    '  return uAccent * (ring * 0.55 + core) * 0.8;',
    '}',

    'void main(){',
    '  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;',
    '  float t = uTime;',
    '  // 镜头推进与轻微俯仰',
    '  p /= (1.0 + uCamPush * 0.10);',
    '  p.y += uCamPush * 0.025;',
    '  // 国殇切片错位',
    '  float slice = floor(p.y * 24.0);',
    '  float sh = hash11(slice * 5.13 + floor(t * 0.6)) - 0.5;',
    '  p.x += sh * 0.028 * uFracture;',
    '  // 漩涡空间扭曲',
    '  if(uVortex > 0.01){',
    '    vec2 vc = p - vec2(uMouse.x * 0.14, 0.02 + uMouse.y * 0.1);',
    '    float vr = length(vc);',
    '    float va = atan(vc.y, vc.x) + uVortex * 0.55 * exp(-vr * 3.0);',
    '    p = vec2(uMouse.x * 0.14, 0.02 + uMouse.y * 0.1) + vr * vec2(cos(va), sin(va));',
    '  }',
    '  vec3 col = vec3(0.0);',
    '  col += renderSky(p, t);',
    '  col += renderStars(p, t);',
    '  col += renderOrbit(p, t);',
    '  col += renderTracks(p, t);',
    '  col += renderSun(p, t);',
    '  col += renderFog(p, t);',
    '  // 山峦与水域合成',
    '  vec3 mt = renderMountains(p, t);',
    '  col = mix(col, mt, uMountain * 0.82);',
    '  col += renderWater(p, t);',
    '  col += renderVortex(p, t);',
    '  col += renderGrow(p, t);',
    '  col += renderPhoenix(p, t);',
    '  col += renderFracture(p, t);',
    '  col += renderTouch(p, t);',
    '  // 光晕与氛围光',
    '  float r = length(p - vec2(0.0, 0.02));',
    '  col += uAccent * exp(-r * 2.6) * 0.055 * uGlow;',
    '  // 曝光与电影调色',
    '  col *= uExposure;',
    '  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);',
    '  col = pow(max(col, 0.0), vec3(0.94));',
    '  // 暗角',
    '  float vig = 1.0 - 0.52 * pow(length(p * vec2(0.82, 1.04)), 1.75);',
    '  col *= clamp(vig, 0.25, 1.0);',
    '  // 胶片颗粒',
    '  float grain = (hash21(gl_FragCoord.xy + fract(t * 0.73) * 137.0) - 0.5) * 0.020;',
    '  col += grain;',
    '  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);',
    '}'
  ].join('\n');

  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('[九歌玄籁] Shader compile error:', gl.getShaderInfoLog(s));
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  function Scene(canvas) {
    this.canvas = canvas;
    this.gl = null;
    this.fallback = null;
    try {
      this.gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' })
             || canvas.getContext('experimental-webgl');
    } catch (e) { this.gl = null; }

    if (this.gl) {
      var gl = this.gl;
      var vs = compile(gl, gl.VERTEX_SHADER, VERT);
      var fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
      if (vs && fs) {
        var prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          this.prog = prog;
          gl.useProgram(prog);
          var buf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
          var loc = gl.getAttribLocation(prog, 'aPos');
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
          this.u = {};
          var names = ['uRes','uTime','uMouse','uMouseVel','uScroll','uCamPush','uClick','uClickT','uReveal',
            'uColA','uColB','uAccent','uStars','uNebula','uFog','uSun','uSunY','uWater','uMountain',
            'uVortex','uTracks','uOrbit','uGrow','uFracture','uPhoenix','uGlow','uRain','uSplit','uExposure'];
          for (var i = 0; i < names.length; i++) this.u[names[i]] = gl.getUniformLocation(prog, names[i]);
        } else {
          console.error('[九歌玄籁] Program link error:', gl.getProgramInfoLog(prog));
          this.gl = null;
        }
      } else { this.gl = null; }
    }
    if (!this.gl) this.fallback = canvas.getContext('2d');
    this.resize();
  }

  Scene.prototype.resize = function () {
    var dpr = Math.min(global.devicePixelRatio || 1, 1.5);
    var w = Math.max(1, Math.floor(global.innerWidth * dpr));
    var h = Math.max(1, Math.floor(global.innerHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    if (this.gl) this.gl.viewport(0, 0, w, h);
  };

  Scene.prototype.render = function (state) {
    if (this.gl && this.prog) {
      var gl = this.gl, u = this.u, p = state.p;
      gl.uniform2f(u.uRes, this.canvas.width, this.canvas.height);
      gl.uniform1f(u.uTime, state.time);
      gl.uniform2f(u.uMouse, state.mouse.x, state.mouse.y);
      gl.uniform1f(u.uMouseVel, state.mouseVel);
      gl.uniform1f(u.uScroll, state.progress);
      gl.uniform1f(u.uCamPush, state.camPush);
      gl.uniform2f(u.uClick, state.click.x, state.click.y);
      gl.uniform1f(u.uClickT, state.clickT);
      gl.uniform1f(u.uReveal, state.reveal);
      gl.uniform3fv(u.uColA, p.colA);
      gl.uniform3fv(u.uColB, p.colB);
      gl.uniform3fv(u.uAccent, p.accent);
      var keys = ['uStars','uNebula','uFog','uSun','uSunY','uWater','uMountain','uVortex',
        'uTracks','uOrbit','uGrow','uFracture','uPhoenix','uGlow','uRain','uSplit','uExposure'];
      var map = ['stars','nebula','fog','sun','sunY','water','mountain','vortex',
        'tracks','orbit','grow','fracture','phoenix','glow','rain','split','exposure'];
      for (var i = 0; i < keys.length; i++) gl.uniform1f(u[keys[i]], p[map[i]]);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    } else if (this.fallback) {
      var ctx = this.fallback, w = this.canvas.width, h = this.canvas.height;
      var g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, rgb(state.p.colA));
      g.addColorStop(1, rgb(state.p.colB));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  };

  function rgb(a) {
    return 'rgb(' + Math.round(a[0] * 255) + ',' + Math.round(a[1] * 255) + ',' + Math.round(a[2] * 255) + ')';
  }

  JG.Scene = Scene;
  JG.rgb = rgb;
})(window);
