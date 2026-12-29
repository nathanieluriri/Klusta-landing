import {
  BoxGeometry, CanvasTexture, CapsuleGeometry, CircleGeometry, Color, CylinderGeometry, ExtrudeGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PlaneGeometry, PMREMGenerator, Quaternion, Scene, Shape, ShapeGeometry, SRGBColorSpace, TorusGeometry, Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { combine, film, monitor } from './screens.js'
import print from '../../brand/print.svg?raw'

const CHALK = 0xfff8f4, DEEP = 0x140b66, INDIGO = 0x1f16b8, PINK = 0xffb3e6, TANGERINE = 0xff5b1f

export function studio(renderer) {
  const s = new Scene()
  const card = (color, power, w, h, at) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: 2 }))
    m.position.set(...at); m.lookAt(0, 0, 0); s.add(m)
  }
  s.background = new Color(0xa79fe0)
  card(0xfff6f0, 9, 12, 7, [-3, 9, 5])
  card(0xffd9f2, 4, 4, 9, [10, 3, 3])
  card(0xff8a5c, 3, 4, 7, [-10, 1, -2])
  card(0x5a4bff, 3, 14, 5, [0, -2, -10])
  card(0x3a2f9a, 1, 20, 20, [0, -8, 0])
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

/* Concept device: a small box with twenty ribs, five of them orange. */
export function device() {
  const g = new Group(), W = 3.5, D = 2.5
  const shell = new Mesh(new RoundedBoxGeometry(W, 0.86, D, 6, 0.3), mat(CHALK, 0.38))
  const foot = new Mesh(new RoundedBoxGeometry(W * 0.93, 0.3, D * 0.92, 4, 0.12), mat(DEEP, 0.5))
  foot.position.y = -0.46
  g.add(shell, foot)

  const rib = new InstancedMesh(new CapsuleGeometry(0.036, W - 0.78, 4, 10).rotateZ(Math.PI / 2), mat(0xffffff, 0.35), 20)
  const m = new Matrix4()
  for (let i = 0; i < 20; i++) {
    rib.setMatrixAt(i, m.makeTranslation(0, 0.43, (i - 9.5) * 0.098))
    rib.setColorAt(i, new Color(i % 4 === 2 ? TANGERINE : PINK))
  }
  g.add(rib)

  const lamps = new InstancedMesh(new CircleGeometry(0.026, 14), new MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 20)
  for (let i = 0; i < 20; i++) lamps.setMatrixAt(i, m.makeTranslation(-0.95 + i * 0.1, -0.12, D / 2 + 0.002))
  const strip = new Mesh(roundRect(2.16, 0.16, 0.08), mat(DEEP, 0.25))
  strip.position.set(0, -0.12, D / 2 + 0.001)
  lamps.position.z = 0.002
  g.add(strip, lamps)
  const on = [new Color(TANGERINE), new Color(PINK)], off = new Color(0x2a2280), c = new Color()
  g.userData.lamps = (litA, litB, t) => {
    for (let i = 0; i < 20; i++) {
      const five = i % 4 === 2, lit = five ? litA : litB
      c.copy(off).lerp(on[five ? 0 : 1], lit * (0.72 + 0.28 * Math.sin(t * 5 - i * 0.55)))
      lamps.setColorAt(i, c)
    }
    lamps.instanceColor.needsUpdate = true
  }
  g.userData.lamps(1, 1, 0)

  g.add(badge(D))

  const port = (x, z, r) => {
    const ring = new Mesh(new TorusGeometry(r, 0.03, 8, 28), mat(DEEP, 0.3))
    ring.rotation.y = Math.PI / 2; ring.position.set(x, 0, z)
    const hole = new Mesh(new CircleGeometry(r, 24), new MeshBasicMaterial({ color: 0x070326 }))
    hole.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2; hole.position.set(x * 1.0005, 0, z)
    g.add(ring, hole)
  }
  port(-W / 2, -0.42, 0.22); port(-W / 2, 0.38, 0.3)
  const slot = new Mesh(roundRect(1.72, 0.2, 0.1), new MeshBasicMaterial({ color: 0x070326 }))
  slot.rotation.y = Math.PI / 2; slot.position.x = W / 2 + 0.002
  g.add(slot)
  return g
}

export function phone(kind) {
  const g = new Group(), W = 2, H = 4.2
  const slab = new ExtrudeGeometry(outline(W + 0.06, H + 0.06, 0.25), { depth: 0.14, bevelSize: 0.045, bevelThickness: 0.045, bevelSegments: 4, curveSegments: 12 })
  slab.translate(0, 0, -0.07)
  const body = new Mesh(slab, mat(0x2a1fa0, 0.25, 0.3))
  const ui = { monitor, combine, film: () => film(true) }[kind]()
  const glass = new Mesh(roundRect(W, H, 0.22), new MeshBasicMaterial({ map: ui.t, toneMapped: false }))
  glass.position.z = 0.1175
  const face = new Mesh(roundRect(W + 0.06, H + 0.06, 0.25), new MeshBasicMaterial({ color: 0x080330 }))
  face.position.z = 0.116
  const key = new Mesh(new BoxGeometry(0.03, 0.5, 0.08), mat(TANGERINE, 0.4))
  key.position.set(W / 2 + 0.075, 0.7, 0)
  g.add(body, face, glass, key)
  g.userData.ui = ui
  return g
}

export function tv() {
  const g = new Group(), W = 5, H = W * 0.5625
  const body = new Mesh(new RoundedBoxGeometry(W + 0.16, H + 0.16, 0.16, 4, 0.07), mat(0x0a0530, 0.35, 0.2))
  const ui = film()
  const glass = new Mesh(roundRect(W, H, 0.06), new MeshBasicMaterial({ map: ui.t, toneMapped: false }))
  glass.position.z = 0.083
  g.add(body, glass)
  for (const x of [-1.5, 1.5]) {
    const leg = new Mesh(new CylinderGeometry(0.03, 0.045, 0.5, 10), mat(0x0a0530, 0.4))
    leg.position.set(x, -H / 2 - 0.3, 0); leg.rotation.z = x < 0 ? -0.3 : 0.3
    g.add(leg)
  }
  g.userData.ui = ui
  return g
}

/* The signs around the numbers: plus, equals and the open question. */
export function signs() {
  const g = new Group(), m = mat(CHALK, 0.4)
  const bar = (len) => new Mesh(new CapsuleGeometry(0.17, len, 6, 14), m)
  const plus = new Group(), p1 = bar(1.05), p2 = bar(1.05)
  p2.rotation.z = Math.PI / 2; plus.add(p1, p2)
  const equals = new Group(), e1 = bar(1.05), e2 = bar(1.05)
  e1.rotation.z = e2.rotation.z = Math.PI / 2; e1.position.y = 0.36; e2.position.y = -0.36; equals.add(e1, e2)
  const ask = new Group()
  const hook = new Mesh(new TorusGeometry(1.02, 0.36, 14, 40, Math.PI * 1.28), m)
  hook.rotation.z = -Math.PI * 0.32; hook.position.y = 1.3

  const stalk = new Mesh(new CapsuleGeometry(0.36, 0.55, 8, 18), m)
  stalk.position.set(0, -0.62, 0)
  const q = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -0.66)
  const neck = new Mesh(new CapsuleGeometry(0.36, 0.85, 8, 18), m)
  neck.quaternion.copy(q); neck.position.set(0.3, 0.12, 0)
  const cap = new Mesh(new CapsuleGeometry(0.36, 0.01, 8, 18), m); cap.position.set(-1.02 * Math.cos(0.12), 1.3 + 0.12, 0)
  const dot = new Mesh(new CapsuleGeometry(0.42, 0.001, 10, 20), m)
  dot.position.y = -2.28
  ask.add(hook, neck, stalk, cap, dot)
  g.add(plus, equals, ask)
  g.userData = { plus, equals, ask }
  return g
}
