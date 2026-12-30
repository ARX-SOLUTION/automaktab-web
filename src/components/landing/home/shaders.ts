/** Places every grain: scattered, on a thread, in the figure, in its payment, in its branch, and on the way between two of them. */
export const VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec2 a0;
layout(location=1) in vec2 a1;
layout(location=2) in vec2 a2;
layout(location=3) in vec2 a3;
layout(location=4) in vec2 aSeed;
layout(location=5) in vec2 aThread;
uniform vec2 uRes;
uniform float uT;
uniform float uTime;
uniform float uFront;
uniform float uTurn;
uniform float uThreads;
uniform vec2 uSpan;
uniform vec2 uWide;
uniform vec3 uHub;
uniform float uSrc;
uniform float uRow[4];
uniform float uDpr;
uniform float uGrow;
uniform vec3 uPointer;
out float vAlpha;
out float vHot;
float shade;
float reach;
float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
vec2 thread() {
  float s = aThread.x;
  float side = mod(s, 4.0);
  float place = floor(s / 4.0) / (uThreads / 4.0 - 1.0);
  float o = place * 2.0 - 1.0;
  float lane = (side + place) * 0.5 - 1.0;
  float u = fract(aThread.y + uTime * (0.032 + 0.016 * hash(s)));
  float come = clamp(u / 0.36, 0.0, 1.0);
  float leave = clamp((u - 0.62) / 0.38, 0.0, 1.0);
  int to = int(side);
  reach = u;
  float along = mix(uSpan.x, uHub.x, 1.0 - pow(1.0 - come, 1.5));
  along = mix(along, uSpan.y, pow(leave, 1.4));
  float across = mix(uSrc + lane * uWide.x, uHub.y, smoothstep(0.25, 1.0, come));
  across += sin(come * 6.0 + lane * 2.6) * uWide.x * 0.42 * (1.0 - come) * smoothstep(0.0, 0.25, come);
  across = mix(across, uRow[to] + o * uWide.y, smoothstep(0.0, 0.6, leave));
  float w = smoothstep(0.12, 0.38, u) * (1.0 - smoothstep(0.6, 0.8, u));
  float turn = side * 1.571 + place * 1.5 + u * 15.0;
  float tilt = 0.35 + place * 2.3;
  float spin = side * 1.571 + place * 1.1 + uTime * 0.05;
  vec3 e1 = vec3(cos(spin), sin(spin), 0.0);
  vec3 e2 = vec3(-sin(spin) * cos(tilt), cos(spin) * cos(tilt), sin(tilt));
  vec3 ball = (e1 * cos(turn) + e2 * sin(turn)) * uHub.z * (0.86 + 0.14 * place);
  shade = smoothstep(0.0, 0.07, u) * mix(1.0, 0.62 + 0.38 * ball.z / uHub.z, w);
  vec2 p = vec2(along, across) + ball.xy * w;
  return uTurn > 0.5 ? p.yx : p;
}
vec2 pick(int i) { return i == 0 ? a0 : i == 1 ? thread() : i == 2 ? a1 : i == 3 ? a2 : a3; }
void main() {
  float seg = min(floor(uT), 3.0);
  shade = 1.0;
  reach = 0.0;
  float f = uT - seg;
  int i = int(seg);
  vec2 A = pick(i);
  vec2 B = pick(i + 1);
  float lag = i == 2 ? mix(aSeed.x, A.x / uRes.x, 0.6) : aSeed.x;
  float e = clamp(f * 1.55 - lag * 0.55, 0.0, 1.0);
  e = e * e * (3.0 - 2.0 * e);
  vec2 d = B - A;
  float arc = sin(3.14159265 * e);
  vec2 p = mix(A, B, e) + vec2(-d.y, d.x) * arc * (aSeed.y - 0.5) * 0.22;
  vec2 q = p - uPointer.xy;
  float k = pow(1.0 - smoothstep(0.0, 120.0, length(q)), 1.6) * uPointer.z;
  p += normalize(q + 0.0001) * k * 30.0;
  float strung = clamp(1.0 - abs(uT - 1.0) * 1.6, 0.0, 1.0);
  float lit = step(reach, uFront);
  float now = lit * smoothstep(uFront - 0.34, uFront - 0.02, reach);
  vHot = max(k, now * strung);
  gl_PointSize = (1.05 + aSeed.y * 0.95) * (1.0 + arc * 0.45) * mix(1.0, 0.86 + 0.55 * now, strung) * uGrow * uDpr;
  float born = i == 0 ? mix(0.3, 1.0, e) : 1.0;
  vAlpha = (0.55 + 0.45 * fract(aSeed.y * 7.31)) * born * mix(1.0, shade * mix(0.4, 0.86, max(lit * 0.7, now)), strung);
  vec2 c = p / uRes * 2.0 - 1.0;
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
}`;

/** A round grain in ink, turning to the accent colour where the record passes or the pointer pushes. */
export const FRAGMENT = `#version 300 es
precision mediump float;
in float vAlpha;
in float vHot;
out vec4 color;
void main() {
  float a = (1.0 - smoothstep(0.32, 0.5, length(gl_PointCoord - 0.5))) * vAlpha;
  vec3 ink = mix(vec3(0.035, 0.149, 0.204), vec3(0.145, 0.388, 0.922), clamp(vHot * 2.4, 0.0, 1.0));
  color = vec4(ink * a, a);
}`;
