import {
  BoxGeometry, CanvasTexture, CapsuleGeometry, CircleGeometry, Color, ExtrudeGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PlaneGeometry, PMREMGenerator, RingGeometry, Scene, ShaderMaterial, Shape, ShapeGeometry, SRGBColorSpace, TorusGeometry, Vector2,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { SHOTS, footage, shot, sign } from './screens.js'
import { CARDS, PIC } from './shapes.js'
import { PLATFORMS } from '../platforms.js'
import { SHEET, WHO } from '../people.js'
import print from '../../brand/print.svg?raw'
import mark from '../../brand/k-small.svg?raw'

const PAPER = 0xf5f8fd, NAVY = 0x101e37, BLUE = 0x134cc7
const TINTS = [0x64adff, 0x134cc7, 0x65dfc0]

export function studio(renderer) {
  const s = new Scene()
  const card = (color, power, w, h, at) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: 2 }))
    m.position.set(...at); m.lookAt(0, 0, 0); s.add(m)
  }
  s.background = new Color(0x9fb4d6)
  card(0xffffff, 9, 12, 7, [-3, 9, 5])
  card(0xd6fff2, 4, 4, 9, [10, 3, 3])
  card(0x80c1ff, 3, 4, 7, [-10, 1, -2])
  card(0x2a66e6, 3, 14, 5, [0, -2, -10])
  card(0x20395b, 1, 20, 20, [0, -8, 0])
  card(0xffffff, 2.6, 10, 5, [2, 2, 11])
  const g = new PMREMGenerator(renderer), t = g.fromScene(s, 0.03).texture
  g.dispose()
  return t
}

const mat = (color, roughness = 0.42, metalness = 0) => new MeshStandardMaterial({ color, roughness, metalness })
const outline = (w, h, r) => {
  const s = new Shape(), x = -w / 2, y = -h / 2
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0)
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2)
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI)
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5)
  return s
}
const roundRect = (w, h, r) => {
  const g = new ShapeGeometry(outline(w, h, r), 10), p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + h / 2) / h)
  return g
}

/* The name on the front, drawn from the same file as the rest of the site. */
function badge(D) {
  const [x0, y0, w, h] = print.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number)
  const c = document.createElement('canvas'), k = 256 / h
  c.height = 256; c.width = Math.round(w * k)
  const x = c.getContext('2d')
  x.setTransform(k, 0, 0, k, -x0 * k, -y0 * k)
  for (const [, fill, d] of print.matchAll(/fill="([^"]+)" d="([^"]+)"/g)) { x.fillStyle = fill; x.fill(new Path2D(d)) }
  const map = new CanvasTexture(c)
  map.colorSpace = SRGBColorSpace; map.anisotropy = 8
  const m = new Mesh(new PlaneGeometry(0.27 * w / h, 0.27), new MeshStandardMaterial({ map, transparent: true, roughness: 0.4 }))
  m.position.set(-1.08 + 0.135 * w / h, 0.15, D / 2 + 0.003)
  return m
}

/* Concept device: a small box with one rib and one lamp for every line. */
export function device() {
  const g = new Group(), W = 3.5, D = 2.5
  const shell = new Mesh(new RoundedBoxGeometry(W, 0.86, D, 6, 0.3), mat(PAPER, 0.38))
  const foot = new Mesh(new RoundedBoxGeometry(W * 0.93, 0.3, D * 0.92, 4, 0.12), mat(NAVY, 0.5))
  foot.position.y = -0.46
  g.add(shell, foot)

  const rib = new InstancedMesh(new CapsuleGeometry(0.036, W - 0.78, 4, 10).rotateZ(Math.PI / 2), mat(0xffffff, 0.35), 21)
  const m = new Matrix4()
  for (let i = 0; i < 21; i++) {
    rib.setMatrixAt(i, m.makeTranslation(0, 0.43, (i - 10) * 0.094))
    rib.setColorAt(i, new Color(TINTS[i % 3]))
  }
  g.add(rib)

  const lamps = new InstancedMesh(new CircleGeometry(0.026, 14), new MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 21)
  for (let i = 0; i < 21; i++) lamps.setMatrixAt(i, m.makeTranslation(-0.95 + i * 0.1, -0.12, D / 2 + 0.002))
  const strip = new Mesh(roundRect(2.16, 0.16, 0.08), mat(NAVY, 0.25))
  strip.position.set(0, -0.12, D / 2 + 0.001)
  lamps.position.z = 0.002
  g.add(strip, lamps)
  const on = [new Color(0x80c1ff), new Color(0xf2f6fc), new Color(0x82ebcd)], off = new Color(0x31456a), c = new Color()
  g.userData.lamps = (lit, t) => {
    for (let i = 0; i < 21; i++) {
      c.copy(off).lerp(on[i % 3], lit[i % 3] * (0.72 + 0.28 * Math.sin(t * 5 - i * 0.55)))
      lamps.setColorAt(i, c)
    }
    lamps.instanceColor.needsUpdate = true
  }
  g.userData.lamps([1, 1, 1], 0)

  g.add(badge(D))

  const port = (x, z, r) => {
    const ring = new Mesh(new TorusGeometry(r, 0.03, 8, 28), mat(BLUE, 0.3))
    ring.rotation.y = Math.PI / 2; ring.position.set(x, 0, z)
    const hole = new Mesh(new CircleGeometry(r, 24), new MeshBasicMaterial({ color: 0x060d1b }))
    hole.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2; hole.position.set(x * 1.0005, 0, z)
    g.add(ring, hole)
  }
  for (const z of [-0.68, 0, 0.68]) port(-W / 2, z, 0.25)
  const slot = new Mesh(roundRect(1.72, 0.2, 0.1), new MeshBasicMaterial({ color: 0x060d1b }))
  slot.rotation.y = Math.PI / 2; slot.position.x = W / 2 + 0.002
  g.add(slot)
  return g
}

const screen = (name, w) => {
  const { t, ready } = shot(name), h = w / SHOTS[name][1]
  const m = new Mesh(roundRect(w, h, 0.05), new MeshBasicMaterial({ map: t, toneMapped: false }))
  return { m, h, ui: { t, ready } }
}

export function phone() {
  const g = new Group(), W = 2, H = 4.2, { m, h, ui } = screen('phone', W - 0.1)
  const slab = new ExtrudeGeometry(outline(W + 0.06, H + 0.06, 0.25), { depth: 0.14, bevelSize: 0.045, bevelThickness: 0.045, bevelSegments: 4, curveSegments: 12 })
  slab.translate(0, 0, -0.07)
  const face = new Mesh(roundRect(W + 0.06, H + 0.06, 0.25), new MeshBasicMaterial({ color: 0x0f1318, toneMapped: false }))
  face.position.z = 0.116
  m.position.set(0, H / 2 - h / 2 - 0.3, 0.1175)
  const notch = new Mesh(roundRect(0.5, 0.12, 0.06), new MeshBasicMaterial({ color: 0x000000 }))
  notch.position.set(0, H / 2 - 0.16, 0.118)
  const key = new Mesh(new BoxGeometry(0.03, 0.5, 0.08), mat(0x65dfc0, 0.4))
  key.position.set(W / 2 + 0.075, 0.7, 0)
  g.add(new Mesh(slab, mat(0x20395b, 0.25, 0.3)), face, m, notch, key)
  g.userData.ui = ui
  return g
}

export function laptop() {
  const g = new Group(), W = 4.6, { m, h, ui } = screen('studio', W - 0.2), H = h + 0.2, metal = mat(0xc9d6ea, 0.34, 0.25)
  const lid = new Group()
  const back = new Mesh(new RoundedBoxGeometry(W, H, 0.09, 4, 0.04), metal)
  const bezel = new Mesh(roundRect(W - 0.04, H - 0.04, 0.09), new MeshBasicMaterial({ color: 0x0b1220 }))
  bezel.position.z = 0.046; m.position.z = 0.048
  lid.add(back, bezel, m)
  lid.position.set(0, H / 2 + 0.03, -0.42); lid.rotation.x = -0.24
  const deck = new Mesh(new RoundedBoxGeometry(W, 0.12, 3, 4, 0.05), metal)
  deck.position.z = 1.45
  const keys = new Mesh(roundRect(W - 0.6, 1.25, 0.08), mat(0x20324c, 0.6))
  keys.rotation.x = -Math.PI / 2; keys.position.set(0, 0.0615, 0.95)
  const pad = new Mesh(roundRect(1.5, 0.85, 0.08), mat(0xb4c4de, 0.4))
  pad.rotation.x = -Math.PI / 2; pad.position.set(0, 0.0615, 2.25)
  const all = new Group()
  all.add(lid, deck, keys, pad); all.position.y = -H / 2
  g.add(all)
  g.userData.ui = ui
  return g
}

export function display() {
  const g = new Group(), W = 4.5, { m, h, ui } = screen('monitor', W - 0.16), H = h + 0.16
  const body = new Mesh(new RoundedBoxGeometry(W, H, 0.16, 4, 0.07), mat(0x20395b, 0.35, 0.2))
  m.position.z = 0.082
  const neck = new Mesh(new BoxGeometry(0.5, 0.9, 0.08), mat(0x20395b, 0.4))
  neck.position.set(0, -H / 2 - 0.35, -0.1)
  const base = new Mesh(new RoundedBoxGeometry(1.7, 0.08, 1, 3, 0.04), mat(0x20395b, 0.4))
  base.position.set(0, -H / 2 - 0.8, 0)
  g.add(body, m, neck, base)
  g.userData.ui = ui
  return g
}

/* A file from brand/ painted onto a flat plane. */
function decal(svg, h, colors = {}) {
  const [x0, y0, w0, h0] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number)
  const c = document.createElement('canvas'), k = 256 / h0
  c.height = 256; c.width = Math.round(w0 * k)
  const x = c.getContext('2d')
  x.setTransform(k, 0, 0, k, -x0 * k, -y0 * k)
  for (const [tag] of svg.matchAll(/<path[^>]*>/g)) {
    x.fillStyle = colors[tag.match(/class="([^"]+)"/)?.[1]] || tag.match(/fill="([^"]+)"/)?.[1] || '#101e37'
    x.fill(new Path2D(tag.match(/ d="([^"]+)"/)[1]))
  }
  const map = new CanvasTexture(c)
  map.colorSpace = SRGBColorSpace; map.anisotropy = 8
  return new Mesh(new PlaneGeometry(h * w0 / h0, h), new MeshBasicMaterial({ map, transparent: true, toneMapped: false }))
}

const flat = 'out vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }'

/* With no signal the picture stops where it is and falls into blocks. */
const GLASS = /* glsl */ `
precision highp float;
uniform sampler2D map; uniform float uBad, uShade, uTall; uniform vec2 uRes; in vec2 vUv; out vec4 o;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec2 grid = vec2(48.0, 27.0), uv = vUv, cell = floor(uv * grid);
  float row = floor(uv.y * 27.0);
  uv.x += (h(vec2(row, 7.0)) - 0.5) * 0.14 * step(0.66, h(vec2(row, 3.0))) * uBad;
  float broken = step(h(cell) * 0.4 + h(floor(cell / 4.0) + 3.0) * 0.8, uBad * 0.72);
  vec3 c = mix(texture(map, uv).rgb, texture(map, (cell + 0.5) / grid).rgb, broken);
  float l = dot(c, vec3(0.3, 0.59, 0.11));
  c = mix(c, vec3(0.13, 0.18, 0.26) + l * vec3(0.44, 0.52, 0.64), uBad * 0.72);
  vec2 q = gl_FragCoord.xy / uRes;
  float dark = uTall > 0.5 ? smoothstep(0.8, 0.25, q.y) : smoothstep(0.7, 0.12, q.x);
  c = mix(c, mix(vec3(0.047, 0.094, 0.188), vec3(0.13, 0.18, 0.26), uBad), uShade * (0.14 + 0.66 * dark));
  o = vec4(c, 1.0);
}`

/* The picture lights the page around it with its own colours. */
const HALO = /* glsl */ `
precision highp float;
uniform sampler2D map; uniform vec2 uSize; uniform float uBad, uDim; in vec2 vUv; out vec4 o;
void main(){
  vec2 p = (vUv - 0.5) * uSize, half_ = vec2(5.0, 2.8125);
  float d = length(max(abs(p) - half_ + 0.3, 0.0));
  vec3 c = texture(map, clamp(p / (half_ * 2.0) + 0.5, 0.04, 0.96)).rgb;
  c = mix(c * 1.25 + vec3(0.02, 0.07, 0.2), vec3(0.3, 0.38, 0.5), uBad);
  o = vec4(c, exp(-d * d * 0.42) * uDim * (1.0 - 0.7 * uBad));
}`

export function tv(still) {
  const g = new Group(), { w: W, h: H } = PIC.wide, res = new Vector2(1, 1)
  const u = { map: { value: null }, uBad: { value: 0 }, uShade: { value: 0 }, uTall: { value: 0 }, uRes: { value: res } }
  const film = footage(still, (t) => { u.map.value = t })
  u.map.value = film.t
  const body = new Mesh(new RoundedBoxGeometry(W + 0.1, H + 0.1, 0.16, 4, 0.07), mat(0x0a1428, 0.35, 0.2))
  const glass = new Mesh(roundRect(W, H, 0.12), new ShaderMaterial({ uniforms: u, vertexShader: flat, fragmentShader: GLASS, glslVersion: '300 es' }))
  glass.position.z = 0.083
  const hu = { map: { value: film.glow }, uSize: { value: new Vector2(W + 9, H + 9) }, uBad: u.uBad, uDim: { value: 0.6 } }
  const halo = new Mesh(new PlaneGeometry(W + 9, H + 9), new ShaderMaterial({ uniforms: hu, vertexShader: flat, fragmentShader: HALO, transparent: true, depthWrite: false, glslVersion: '300 es' }))
  halo.position.z = -0.9; halo.renderOrder = 1

  const label = (map, w, h, x, y) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }))
    m.position.set(x, y, 0.09); m.renderOrder = 3
    return m
  }
  const wait = new Group()
  const ring = new Mesh(new RingGeometry(0.4, 0.5, 48, 1, 0, 1.6), new MeshBasicMaterial({ color: 0xf2f6fc, transparent: true, toneMapped: false }))
  const track = new Mesh(new RingGeometry(0.4, 0.5, 48), new MeshBasicMaterial({ color: 0xf2f6fc, transparent: true, toneMapped: false }))
  const line = label(sign('Waiting for signal', 4.4, 0.6, '#f2f6fc'), 4.4, 0.6, 0, -0.95)
  ring.position.z = track.position.z = 0.09; ring.position.y = track.position.y = 0.1
  ring.renderOrder = track.renderOrder = 3
  wait.add(track, ring, line)
  g.add(body, glass, halo, wait)

  /* The Klusta strip on the edge of the picture: left on wide screens, on top on tall ones. */
  const lamps = [], dead = new Color(0x31456a), lift = new Color(0x6f9dff), tint = new Color()
  const docks = ['wide', 'tall'].map((name) => {
    const p = PIC[name], tall = name === 'tall', t = p.strip / p.s, d = new Group()
    const shell = new Mesh(new RoundedBoxGeometry(tall ? W + 0.1 : t, tall ? t : H + 0.1, 0.36, 4, 0.13), mat(0x1b3159, 0.3, 0.15))
    d.add(shell)
    p.seats.forEach((q, i) => {
      const at = q / p.s, lamp = new Mesh(roundRect(tall ? 0.86 : 0.15, tall ? 0.15 : 0.86, 0.075), new MeshBasicMaterial({ toneMapped: false }))
      const mouth = new Mesh(new RoundedBoxGeometry(tall ? 1.1 : 0.12, tall ? 0.12 : 0.62, 0.24, 2, 0.05), mat(NAVY, 0.5))
      lamp.position.set(tall ? at : 0.06, tall ? -0.06 : at, 0.183)
      mouth.position.set(tall ? at : -t / 2, tall ? t / 2 : at, 0)
      const well = new Mesh(roundRect(tall ? 1.06 : 0.33, tall ? 0.33 : 1.06, 0.16), new MeshBasicMaterial({ color: 0x0a1428, toneMapped: false }))
      well.position.set(lamp.position.x, lamp.position.y, 0.1815)
      lamps.push({ lamp, i }); d.add(well, lamp, mouth)
    })
    const k = decal(mark, tall ? 0.5 : 0.42, { 'k-one': '#80c1ff', 'k-two': '#82ebcd', 'k-one-deep': '#4a8ee0', 'k-two-deep': '#4fb99d' })
    k.position.set(tall ? -W / 2 + 0.5 : 0, tall ? 0 : H / 2 - 0.36, 0.184)
    d.add(k)
    d.position.set(tall ? 0 : -W / 2 - t / 2, tall ? H / 2 + t / 2 : 0, 0)
    g.add(d)
    return d
  })

  let bad = 0
  g.userData.ui = { t: film.t, ready: film.ready, rest: () => film.run(false) }
  g.userData.film = film; g.userData.map = u.map
  g.userData.live = (dt, now, s, stage) => {
    const down = stage.air ? 0 : 1
    bad = still ? down : bad + (down - bad) * (1 - Math.exp(-dt * (down ? 5 : 9)))
    if (Math.abs(down - bad) < 0.003) bad = down
    film.run(!down); film.shine(now)
    u.uBad.value = bad; u.uShade.value = s.fill; u.uTall.value = stage.tall ? 1 : 0
    res.copy(stage.shared.uRes.value)
    hu.uDim.value = s.halo * (1 - s.fill)
    wait.visible = bad > 0.02
    ring.material.opacity = line.material.opacity = bad; track.material.opacity = bad * 0.22
    ring.rotation.z = -now * 3.6
    wait.position.x = stage.tall ? -s.tv.p[0] / s.tv.s * (1 - s.fill) : W * (0.12 + s.fill * 0.1)
    wait.position.y = stage.tall ? H * 0.1 : 0
    wait.scale.setScalar(1 - s.fill * 0.45)
    docks[0].visible = !stage.tall && s.hold > 0.01; docks[1].visible = stage.tall && s.hold > 0.01
    /* Each lamp takes its cable's colour, brightened where that colour is dark. */
    for (const { lamp, i } of lamps) {
      const c = stage.tone['abc'[i]]
      tint.setRGB(c[0], c[1], c[2], SRGBColorSpace)
      if (c[0] + c[1] < 0.6) tint.lerp(lift, 0.75)
      lamp.material.color.copy(dead).lerp(tint, stage.carry[i])
    }
  }
  return g
}

/* The same live picture on four platforms, held upright like a phone. */
const SLICE = /* glsl */ `
precision highp float;
uniform sampler2D map; in vec2 vUv; out vec4 o;
void main(){ o = vec4(texture(map, vec2(0.66 + (vUv.x - 0.5) * 0.316, vUv.y)).rgb, 1.0); }`

const TINT = { tiktok: ['#fe2c55', '#0b0b0f'], instagram: ['#e1306c', '#d62976'], youtube: ['#ff0033', '#ff0033'], facebook: ['#f02849', '#0866ff'] }
const FACES = [['Ada', 'Watching from Jos'], ['Tunde', 'So clear today'], ['Mum', 'I can see you!'], ['Chidi', 'Sing it again'], ['Zainab', 'Hello from Kano'], ['Kemi', 'What a voice'], ['Uncle Femi', 'All of us are here'], ['Blessing', 'So beautiful']]
function face(name, n, people) {
  const w = 472, h = 840, c = document.createElement('canvas'), x = c.getContext('2d'), [red, own] = TINT[name], p = PLATFORMS[name]
  c.width = w; c.height = h
  const text = (t, px, py, size, weight = 600) => { x.font = `${weight} ${size}px "Archivo Variable", sans-serif`; x.fillText(t, px, py) }
  const pill = (px, py, pw, ph, r, fill) => { x.fillStyle = fill; x.beginPath(); x.roundRect(px, py, pw, ph, r); x.fill() }
  const shade = x.createLinearGradient(0, h, 0, h * 0.42)
  shade.addColorStop(0, '#060c1af2'); shade.addColorStop(1, '#060c1a00')
  x.fillStyle = shade; x.fillRect(0, 0, w, h)
  x.textBaseline = 'middle'
  pill(28, 28, 112, 54, name === 'youtube' ? 8 : 14, red); x.fillStyle = '#fff'; text('LIVE', 46, 57, 32, 760)
  pill(150, 28, 116, 54, 14, '#060c1a99'); x.fillStyle = '#fff'; text(['3,102', '1,248', '864', '517'][n], 166, 57, 30)
  for (let i = 0; i < 2; i++) {
    const [who, says] = FACES[n * 2 + i], y = 556 + i * 78
    x.fillStyle = '#c9d6ea'; text(who, 92, y - 16, 25); x.fillStyle = '#fff'; text(says, 92, y + 16, 29)
  }
  pill(24, 714, 98, 98, 28, own)
  x.save(); x.translate(47, 737); x.scale(52 / 24, 52 / 24); x.fillStyle = '#fff'; x.fill(new Path2D(p.d)); x.restore()
  x.fillStyle = '#fff'; x.font = '720 46px "Anybody Variable", sans-serif'; x.fillText(p.name, 142, 765)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace; t.anisotropy = 8
  people.then((img) => {
    for (let i = 0; i < 2; i++) {
      const y = 556 + i * 78, k = WHO.indexOf(FACES[n * 2 + i][0]), s = img.naturalHeight
      x.save(); x.beginPath(); x.arc(54, y, 27, 0, 7); x.clip(); x.drawImage(img, k * s, 0, s, s, 27, y - 27, 54, 54); x.restore()
    }
    t.needsUpdate = true
  }).catch(() => {})
  return t
}
export function cards(still, stage) {
  const g = new Group(), { w, h, y, at } = CARDS, map = stage.need('tv').userData.map
  const glass = new ShaderMaterial({ uniforms: { map }, vertexShader: flat, fragmentShader: SLICE, glslVersion: '300 es' })
  const img = new Image(), people = new Promise((r, no) => { img.onload = () => r(img); img.onerror = no })
  img.src = SHEET
  let t
  Object.keys(PLATFORMS).forEach((name, n) => {
    const d = new Group()
    const body = new Mesh(new RoundedBoxGeometry(w + 0.14, h + 0.14, 0.22, 5, 0.1), mat(0x1b3159, 0.3, 0.15))
    const film = new Mesh(roundRect(w, h, 0.17), glass), over = new Mesh(roundRect(w, h, 0.17), new MeshBasicMaterial({ map: (t = face(name, n, people)), transparent: true, depthWrite: false, toneMapped: false }))
    film.position.z = 0.113; over.position.z = 0.118; over.renderOrder = 3
    d.add(body, film, over); d.position.set(at[n], y, 0.05)
    g.add(d)
  })
  g.userData.ui = { t, ready: Promise.all([stage.need('tv').userData.ui.ready, people.catch(() => {})]) }
  return g
}
