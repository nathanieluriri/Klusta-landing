import {
  BoxGeometry, CanvasTexture, CapsuleGeometry, CircleGeometry, Color, ExtrudeGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PlaneGeometry, PMREMGenerator, Scene, Shape, ShapeGeometry, SRGBColorSpace, TorusGeometry,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { SHOTS, broadcast, shot } from './screens.js'
import print from '../../brand/print.svg?raw'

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

export function tv() {
  const g = new Group(), W = 5, H = W * 0.5625, ui = broadcast()
  const body = new Mesh(new RoundedBoxGeometry(W + 0.18, H + 0.18, 0.16, 4, 0.07), mat(0x0a1428, 0.35, 0.2))
  const glass = new Mesh(roundRect(W, H, 0.06), new MeshBasicMaterial({ map: ui.t, toneMapped: false }))
  glass.position.z = 0.083
  g.add(body, glass)
  g.userData.ui = ui
  return g
}
