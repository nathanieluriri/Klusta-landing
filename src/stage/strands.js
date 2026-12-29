import { BufferAttribute, BufferGeometry, DataTexture, DoubleSide, FloatType, InstancedBufferGeometry, Mesh, NearestFilter, RGBAFormat, ShaderMaterial, Vector2, Vector3 } from 'three'
import { EACH, M, N, SEAT, buildShapes } from './shapes.js'

/* Each section keeps its own colours. The edge between two sections cuts across sky and lines alike. */
export const SKY = /* glsl */ `
uniform vec3 uSky0[2], uSky1[2], uGlow[2], uGlowAt[2]; uniform vec2 uRes; uniform float uEdge, uBulge;
float under(vec2 px){
  vec2 q = px / uRes;
  float x = q.x * 2.0 - 1.0, e = uEdge + uBulge * (1.0 - x * x);
  return clamp((e - q.y) * uRes.y + 0.5, 0.0, 1.0);
}
vec3 one(vec2 q, vec3 top, vec3 low, vec3 glow, vec3 at){
  vec3 c = mix(low, top, smoothstep(0.0, 1.0, q.y));
  vec2 d = (q - at.xy) * vec2(uRes.x / uRes.y, 1.0);
  return mix(c, glow, exp(-dot(d, d) / (at.z * at.z)) * 0.85);
}
vec3 sky(vec2 px){
  vec2 q = px / uRes; float u = under(px);
  if (u <= 0.0) return one(q, uSky0[0], uSky1[0], uGlow[0], uGlowAt[0]);
  vec3 low = one(q, uSky0[1], uSky1[1], uGlow[1], uGlowAt[1]);
  return u >= 1.0 ? low : mix(one(q, uSky0[0], uSky1[0], uGlow[0], uGlowAt[0]), low, u);
}`

const MOVE = /* glsl */ `
uniform highp sampler2D uTex;
uniform float uFrom, uTo, uMix, uTime, uSway, uSwirl, uKick;
uniform vec3 uCut, uPull, uSag; uniform float uHold, uEnd;
float h1(float n){ return fract(sin(n * 127.1 + 311.7) * 43758.5453); }
float of(vec3 v, float id){ return id < ${EACH - 1}.5 ? v.x : id < ${EACH * 2 - 1}.5 ? v.y : v.z; }
vec4 one1(float j, float s, float id){ return texelFetch(uTex, ivec2(int(j), int(s) * ${N} + int(id)), 0); }
vec4 raw(float j, float s, float id){
  j = clamp(j, 0.0, ${M - 1}.0);
  vec4 a = one1(floor(j), s, id);
  return fract(j) < 0.001 ? a : mix(a, one1(ceil(j), s, id), fract(j));
}
vec4 at(float j, float id){
  /* A cut line springs back from the picture and hangs loose. */
  float cut = of(uCut, id), loose = j / ${M - 1}.0;
  float drain = clamp(smoothstep(0.1, 1.0, cut) * 1.3 - 0.3 * h1(id + 3.0), 0.0, 1.0);
  j *= mix(1.0 - cut * (0.56 + 0.07 * h1(id + 3.0)), 1.0 - drain * (1.0 - uEnd), uHold);
  float u = j / ${M - 1}.0;
  float lag = 0.42 * (h1(id) * 0.45 + u * 0.55);
  float m = clamp((uMix * 1.42 - lag), 0.0, 1.0);
  m = m * m * m * (m * (m * 6.0 - 15.0) + 10.0);
  vec4 a = raw(j, uFrom, id), b = raw(j, uTo, id);
  vec4 p = mix(a, b, m);
  float bump = m * (1.0 - m) * 4.0;
  p.xyz += bump * uSwirl * vec3(sin(u * 5.0 + id * 0.31), cos(u * 4.0 + id * 0.23), sin(u * 6.5 + id * 0.4) * 1.5);
  /* Held lines stay still from the plug onwards, so the frame never leaves the picture. */
  float reach = clamp(u / uEnd, 0.0, 1.0), free = mix(1.0, 1.0 - smoothstep(0.45, 0.96, reach), uHold);
  p.xyz += free * uSway * vec3(0.05 * sin(p.y * 0.7 + uTime * 0.8), 0.09 * sin(p.x * 0.55 + uTime * 0.9 + p.z * 0.2), 0.16 * sin(p.x * 0.42 + p.y * 0.35 - uTime * 0.7));
  float hang = cut * loose * loose * loose * (1.0 - uHold);
  p.xyz += hang * vec3(sin(uTime * 1.3 + id) * 0.22, -1.1 - 0.5 * h1(id), sin(uTime * 1.1 + id * 2.0) * 0.3 + (h1(id + 9.0) - 0.5));
  float tug = u <= uEnd ? reach * reach : 1.0 - smoothstep(uEnd, ${SEAT}, u);
  p.xyz += uHold * cut * (uPull * tug + uSag * 4.0 * reach * (1.0 - reach));
  p.y += free * uKick * sin(u * 60.0 - uTime * 22.0 + id * 0.7) * 0.06;
  return p;
}`

const vert = /* glsl */ `
${MOVE}
uniform float uR, uPx, uAspect, uPluck, uReach, uShare;
uniform vec2 uPtr;
out float vV; out vec3 vC; out vec3 vS; out float vU; out float vCov; out float vZ; flat out float vId;
void main(){
  float j = position.x, id = float(gl_InstanceID);
  vec4 p = at(j, id), q0 = at(j - 1.0, id), q1 = at(j + 1.0, id);
  vec3 v = (modelViewMatrix * vec4(p.xyz, 1.0)).xyz;
  vec3 T = mat3(modelViewMatrix) * (q1.xyz - q0.xyz);
  vec3 c = -normalize(v);
  vec3 s = cross(normalize(T + 1e-6), c);
  float sl = length(s);
  s = sl > 1e-4 ? s / sl : vec3(0.0, 1.0, 0.0);
  float px = max(-v.z, 0.01) * uPx, w = min(p.w, min(q0.w, q1.w));
  float r = uR * w * mix(uShare, 0.8, of(uCut, id)), rr = max(r, px * 0.6 * step(0.01, w));
  vCov = rr > 0.0 ? clamp(r / rr, 0.0, 1.0) : 0.0;
  if (uPluck > 0.001) {
    vec4 cp = projectionMatrix * vec4(v, 1.0);
    vec2 d = cp.xy / max(cp.w, 0.01) - uPtr; d.x *= uAspect;
    float f = exp(-dot(d, d) * uReach) * uPluck * mix(1.0, 1.0 - smoothstep(0.7, 1.0, j / ${M - 1}.0 / uEnd), uHold);
    v.xy += normalize(d + 1e-4) * f * min(-v.z, 16.0) * 0.055;
    v.z += f * 0.35;
  }
  v += s * position.y * rr;
  vV = position.y; vS = s; vC = c; vU = j / ${M - 1}.0; vZ = -v.z; vId = id;
  gl_Position = projectionMatrix * vec4(v, 1.0);
}`

const frag = /* glsl */ `
precision highp float;
${SKY}
uniform vec3 uA[2], uB[2], uC[2], uDull[2], uSpark[2]; uniform vec3 uLit, uCut; uniform float uTime, uFlow, uFreq, uPulse, uFog0, uFog1, uTop, uHush; uniform vec2 uClear;
in float vV; in vec3 vC; in vec3 vS; in float vU; in float vCov; in float vZ; flat in float vId;
out vec4 o;
float h1(float n){ return fract(sin(n * 127.1 + 311.7) * 43758.5453); }
void main(){
  if (vCov < 0.02) discard;
  float which = floor(vId / ${EACH}.0);
  float lit = which < 0.5 ? uLit.x * (1.0 - uCut.x) : which < 1.5 ? uLit.y * (1.0 - uCut.y) : uLit.z * (1.0 - uCut.z);
  float x = clamp(vV, -1.0, 1.0);
  vec3 n = normalize(vS * x + vC * sqrt(max(0.0, 1.0 - x * x)));
  float d = 0.5 + 0.5 * dot(n, normalize(vec3(-0.35, 0.85, 0.45)));
  float low = under(gl_FragCoord.xy);
  vec3 own = which < 0.5 ? mix(uA[0], uA[1], low) : which < 1.5 ? mix(uB[0], uB[1], low) : mix(uC[0], uC[1], low);
  vec3 base = mix(mix(uDull[0], uDull[1], low), own, lit);
  vec3 col = base * mix(0.5, 1.06, smoothstep(0.05, 0.95, d));
  col = mix(col, base * base, (1.0 - d) * 0.35);
  float sp = pow(max(dot(n, normalize(vec3(-0.3, 0.9, 0.75))), 0.0), 34.0);
  col += sp * 0.32 * mix(0.35, 1.0, lit);
  float f = fract(vU * uFreq - uFlow * (0.8 + 0.4 * h1(vId + 7.0)) + h1(vId));
  float pulse = smoothstep(0.72, 0.985, f) * (1.0 - smoothstep(0.985, 1.0, f));
  col = mix(col, mix(uSpark[0], uSpark[1], low), pulse * uPulse * lit * (0.55 + 0.45 * (1.0 - x * x)));
  float fog = smoothstep(uFog0, uFog1, vZ);
  vec3 bg = sky(gl_FragCoord.xy);
  vec2 q = gl_FragCoord.xy / uRes;
  float clear = smoothstep(uClear.x - 0.12, uClear.x + 0.1, q.x) * smoothstep(uClear.y - 0.1, uClear.y + 0.08, q.y);
  vec2 h = (q - 0.5) * vec2(1.0, uRes.y / uRes.x) / vec2(0.46, min(0.13, 0.075 * uRes.y / uRes.x + 0.05));
  clear *= 1.0 - uHush * exp(-dot(h, h) * 1.3);
  float head = mix(0.16, 1.0, smoothstep(0.0, uTop, 1.0 - q.y));
  col = mix(bg, col, (1.0 - clamp(fog, 0.0, 1.0)) * mix(0.05, 1.0, clear) * head);
  o = vec4(mix(bg, col, vCov), 1.0);
}`

const curtainVert = /* glsl */ `
${MOVE}
out float vZ; flat out float vId; out float vY;
void main(){
  float id = float(gl_InstanceID);
  vec4 p = at(position.x, id);
  vY = position.y;
  p.y -= position.y * 9.0; p.z -= 0.03;
  vec4 v = modelViewMatrix * vec4(p.xyz, 1.0);
  vZ = -v.z; vId = id;
  gl_Position = projectionMatrix * v;
}`
const curtainFrag = /* glsl */ `
precision highp float;
${SKY}
uniform vec3 uDeep[2]; uniform float uFog0, uFog1, uCurtain;
in float vZ; flat in float vId; in float vY; out vec4 o;
void main(){
  if (uCurtain < 0.01) discard;
  vec3 bg = sky(gl_FragCoord.xy);
  vec3 c = mix(mix(uDeep[0], uDeep[1], under(gl_FragCoord.xy)), bg, smoothstep(uFog0 * 0.6, uFog1, vZ) * 0.9);
  o = vec4(mix(bg, c, uCurtain), 1.0);
}`

export const pair = () => ({ value: [new Vector3(), new Vector3()] })

export class Strands {
  constructor(shared) {
    this.geo = new InstancedBufferGeometry()
    const pos = new Float32Array(M * 2 * 3), idx = []
    for (let j = 0; j < M; j++) {
      pos.set([j, -1, 0, j, 1, 0], j * 6)
      if (j < M - 1) idx.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 2, j * 2 + 1, j * 2 + 3)
    }
    this.geo.setAttribute('position', new BufferAttribute(pos, 3))
    this.geo.setIndex(idx)
    this.geo.instanceCount = N

    const u = (this.u = {
      ...shared,
      uTex: { value: null }, uFrom: { value: 0 }, uTo: { value: 0 }, uMix: { value: 0 },
      uSway: { value: 1 }, uSwirl: { value: 0.8 }, uCut: { value: new Vector3() }, uPull: { value: new Vector3() }, uSag: { value: new Vector3() }, uHold: { value: 0 }, uEnd: { value: SEAT }, uShare: { value: 1 }, uKick: { value: 0 },
      uR: { value: 0.041 }, uPx: { value: 0.001 }, uAspect: { value: 1 }, uPtr: { value: new Vector2(9, 9) }, uPluck: { value: 0 }, uReach: { value: 22 },
      uA: pair(), uB: pair(), uC: pair(), uDull: pair(), uSpark: pair(), uDeep: pair(),
      uLit: { value: new Vector3(1, 1, 1) }, uFlow: { value: 0 }, uFreq: { value: 3 }, uPulse: { value: 1 },
      uFog0: { value: 14 }, uFog1: { value: 60 }, uCurtain: { value: 0 }, uClear: { value: new Vector2(-1, -1) }, uTop: { value: 0.1 }, uHush: { value: 0 },
    })
    const make = (v, f) => {
      const m = new Mesh(this.geo, new ShaderMaterial({ uniforms: u, vertexShader: v, fragmentShader: f, side: DoubleSide, glslVersion: '300 es' }))
      m.frustumCulled = false
      return m
    }
    this.mesh = make(vert, frag)

    const cg = new InstancedBufferGeometry(), cp = new Float32Array(M * 2 * 3)
    for (let j = 0; j < M; j++) cp.set([j, 0, 0, j, 1, 0], j * 6)
    cg.setAttribute('position', new BufferAttribute(cp, 3))
    cg.setIndex(idx)
    cg.instanceCount = N
    this.curtain = new Mesh(cg, new ShaderMaterial({ uniforms: u, vertexShader: curtainVert, fragmentShader: curtainFrag, side: DoubleSide, glslVersion: '300 es' }))
    this.curtain.frustumCulled = false
    this.curtain.visible = false
  }
  layout(tall) {
    const s = buildShapes(tall)
    this.index = s.index
    this.u.uTex.value?.dispose()
    const t = new DataTexture(s.data, M, s.rows, RGBAFormat, FloatType)
    t.minFilter = t.magFilter = NearestFilter
    t.needsUpdate = true
    this.u.uTex.value = t
  }
}

export function skyQuad(shared) {
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))
  const m = new Mesh(g, new ShaderMaterial({
    uniforms: shared, depthTest: false, depthWrite: false, glslVersion: '300 es',
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 1.0, 1.0); }',
    fragmentShader: `precision highp float; ${SKY} out vec4 o;
    void main(){ vec3 c = sky(gl_FragCoord.xy);
      float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      o = vec4(c + (n - 0.5) / 255.0, 1.0); }`,
  }))
  m.frustumCulled = false
  m.renderOrder = -10
  return m
}
