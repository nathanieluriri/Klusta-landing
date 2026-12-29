import { Euler, Group, NeutralToneMapping, PerspectiveCamera, Scene, Vector2, Vector3, WebGLRenderer } from 'three'
import { Strands, pair, skyQuad } from './strands.js'
import { PIC, SEAT, seatsAt } from './shapes.js'
import { cards, device, display, laptop, phone, studio, tv } from './props.js'

const PROPS = { tv, lap: laptop, mon: display, ph: phone, cards }
const SPOTS = ['box', ...Object.keys(PROPS)]
const HIDE = { p: [0, 0, 0], r: [0, 0, 0], s: 0 }

/* hold: 1 where the plugs, the strip and the picture sit fixed to the layout. fill: 1 where the picture fills the screen.
   lit: how awake each network is. cut: how far each one is cut. play: 1 where visitors can cut them.
   ui: 1 where the picture wears a live screen. */
export const REST = {
  shape: 'feed', cam: [0, 0, 14], look: [0, 0, 0], shift: [0, 0], fov: 35, roll: 0, span: 0, pack: 1.8, spin: [0, 0, 0], move: [0, 0, 0],
  sky0: '#ffffff', sky1: '#dfe9f8', glow: '#ffffff', glowAt: [0.5, 0.5, 0.6],
  a: '#80c1ff', b: '#f2f6fc', c: '#82ebcd', dull: '#3d5478', spark: '#ffffff', deep: '#101e37',
  lit: [1, 1, 1], cut: [0, 0, 0], play: 0, tags: 0, ui: 0, hold: 0, fill: 0, halo: 0.6, floor: 640, flow: 0.12, freq: 3, pulse: 0.9, sway: 1, swirl: 0.8, r: 0.046, fog: [16, 70], curtain: 0, clear: [-0.2, -0.2], hush: 0, par: 0.55,
  box: HIDE, tv: HIDE, lap: HIDE, mon: HIDE, ph: HIDE, cards: HIDE,
}

const COLOURS = new Set(['sky0', 'sky1', 'glow', 'a', 'b', 'c', 'dull', 'spark', 'deep'])
const PAINT = [...COLOURS, 'glowAt']
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] }
const mix = (a, b, t) => {
  if (typeof a === 'number') return a + (b - a) * t
  if (Array.isArray(a)) return a.map((v, i) => mix(v, b[i], t))
  if (typeof a === 'object') { const o = {}; for (const k in a) o[k] = mix(a[k], b[k], t); return o }
  return t < 0.5 ? a : b
}
const ease = (t) => t * t * (3 - 2 * t)

/* Keys only list what changes. Everything else carries over from the key before. */
export function compile(keys) {
  let last = REST
  return keys.map((k) => {
    const full = { ...last, lin: false, ...k }
    for (const p of SPOTS) if (k[p]) full[p] = { ...last[p], ...k[p] }
    last = full
    const out = { ...full }
    for (const c of COLOURS) out[c] = hex(full[c])
    return out
  })
}

export class Stage {
  constructor(canvas) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false })
    this.renderer.toneMapping = NeutralToneMapping
    this.renderer.toneMappingExposure = 1.02
    this.scene = new Scene()
    this.cam = new PerspectiveCamera(35, 1, 0.05, 160)
    this.shared = {
      uTime: { value: 0 }, uRes: { value: new Vector2(1, 1) },
      uSky0: pair(), uSky1: pair(), uGlow: pair(), uGlowAt: pair(), uEdge: { value: -9 }, uBulge: { value: 0 },
    }
    this.scene.add(skyQuad(this.shared))
    this.strands = new Strands(this.shared)
    this.world = new Group()
    this.box = device()
    this.world.add(this.strands.curtain, this.strands.mesh, this.box)
    this.scene.add(this.world)
    this.scene.environment = studio(this.renderer)
    this.scene.environmentIntensity = 0.8
    this.props = { box: this.box }
    this.keys = []
    this.t = 0
    this.flow = 0
    this.user = [0, 0, 0]
    this.cut = [0, 0, 0]
    this.air = 1
    this.tagAt = null
    this.px = 80
    this.plug = 164
    this.gut = 60
    this.y = null
    this.vel = 0
    this.ptr = new Vector2()
    this.aim = new Vector2()
    this.pluck = 0
    this.still = false
    this.blend = null
    this.dpr = 1
  }

  /* Screens are only built on pages that show them. */
  need(name) {
    if (this.props[name]) return this.props[name]
    const o = PROPS[name](this.still, this)
    this.props[name] = o
    this.world.add(o)
    o.userData.ui?.ready.then(() => this.onready?.())
    return o
  }

  warm() {
    if (!this.warmed) {
      this.warmed = true
      const c = this.strands.curtain, was = c.visible
      c.visible = true
      this.renderer.compile(this.scene, this.cam)
      c.visible = was
      return true
    }
    const next = Object.keys(PROPS).find((n) => !this.props[n] && this.keys.some((k) => k[n].s > 0))
    if (!next) return false
    const o = this.need(next)
    const { ui } = o.userData
    Promise.resolve(ui.ready).then(() => { if (ui.t.image) this.renderer.initTexture(ui.t); this.onready?.() })
    this.renderer.compile(o, this.cam, this.scene)
    o.userData.prime = 3
    return true
  }

  size(w, h, dpr, view = h) {
    this.w = w; this.h = h; this.view = view; this.dpr = dpr
    this.renderer.setPixelRatio(dpr)
    this.renderer.setSize(w, h, false)
    this.shared.uRes.value.set(Math.round(w * dpr), Math.round(h * dpr))
    const tall = w / h < 0.85
    if (tall !== this.tall) { this.tall = tall; this.strands.layout(tall) }
  }

  setKeys(keys, y, instant, rooms) {
    if (!instant && this.now) this.blend = { from: this.now, paint: this.paint, t: 0 }
    this.keys = keys
    let last = [keys[0]]
    this.rooms = rooms.map((r) => {
      const own = keys.filter((k) => k.at[0] === r.name)
      return { ...r, keys: (last = own.length ? own : [last[last.length - 1]]) }
    })
    this.y = y
  }

  /* First load: the lines arrive as loose cable and write the opening shape. */
  open() {
    if (this.still) return
    const s = this.sample(this.y)
    this.blend = { from: { ...s, from: 'far', to: 'far', m: 0, tags: 0, ui: 0, cam: [s.cam[0] - 6, s.cam[1], s.cam[2] * 0.6] }, paint: [0, 0].map(() => this.colours(this.rooms[0], this.y)), t: 0, long: 2.1 }
  }

  /* Colours belong to a section, so its words always sit on its own ground. */
  colours(room, y) {
    const k = room.keys
    let i = 0
    while (i < k.length - 2 && y >= k[i + 1].y) i++
    const a = k[i], b = k[Math.min(i + 1, k.length - 1)]
    const t = b.y > a.y ? ease(Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y)))) : 0
    const o = {}
    for (const c of PAINT) o[c] = mix(a[c], b[c], t)
    return o
  }

  sample(y) {
    const k = this.keys
    let i = 0
    while (i < k.length - 2 && y >= k[i + 1].y) i++
    const a = k[i], b = k[Math.min(i + 1, k.length - 1)]
    const raw = b.y > a.y ? Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y))) : 0
    const s = mix(a, b, b.lin ? raw : ease(raw))
    s.from = a.shape; s.to = b.shape; s.m = a.shape === b.shape ? 0 : raw
    return s
  }

  frame(dt, y, pointer, press) {
    dt = Math.min(dt, 0.05)
    this.t += dt
    const before = this.y
    const pull = this.still ? 1 : 1 - Math.exp(-dt * 8.5)
    this.y += (y - this.y) * pull
    if (Math.abs(y - this.y) < 0.05) this.y = y
    const v = dt > 0 ? (this.y - before) / dt / this.h : 0
    this.vel += (v - this.vel) * (1 - Math.exp(-dt * 6))
    const rush = Math.min(3, Math.abs(this.vel))

    let s = this.sample(this.y)
    const u = this.strands.u, ix = this.strands.index
    if (this.blend) {
      this.blend.t += dt / (this.still ? 0.01 : this.blend.long || 1.35)
      const f = this.blend.from, q = Math.min(1, this.blend.t)
      const to = s.m > 0.5 ? s.to : s.from
      const e = mix(f, s, ease(q))
      e.from = f.m > 0.5 ? f.to : f.from; e.to = to; e.m = e.from === to ? 0 : q
      if (q >= 1) this.blend = null
      else s = e
    }
    this.now = s

    const live = this.still ? 0 : 1
    this.flow += s.flow * dt * (1 + rush * 3.2 + this.cut.reduce((a, b) => a + b, 0) * 0.7) * live
    const ease1 = this.still ? 1 : 1 - Math.exp(-dt * 7)
    for (let i = 0; i < 3; i++) this.cut[i] += (Math.max(s.cut[i], this.user[i] * s.play) - this.cut[i]) * ease1
    const carry = this.cut.map((c, i) => s.lit[i] * (1 - c)), up = carry.reduce((a, b) => a + b, 0)
    this.carry = carry
    this.air = up > 0.35 ? 1 : 0
    this.shared.uTime.value = this.t * live
    const rooms = this.rooms, above = rooms.find((r) => r.top + r.h > y + 1) || rooms[rooms.length - 1]
    const below = rooms.find((r) => r.top + r.h > y + this.view - 1) || rooms[rooms.length - 1]
    const paint = [this.colours(above, this.y), this.colours(below, this.y)]
    let edge = above === below ? -9 : 1 - (below.top - y) / this.h, bulge = Math.max(-0.05, Math.min(0.05, this.vel * 0.035)) * live
    if (this.blend && this.blend.t < 0.55) {
      /* A new page rises from the bottom in its own colours. */
      const q = ease(this.blend.t / 0.55)
      paint[1] = paint[0]; paint[0] = this.blend.paint[0]
      edge = q * 1.2 - 0.1; bulge = Math.sin(q * Math.PI) * 0.1
    } else this.paint = paint
    this.tone = paint[1]
    this.shared.uEdge.value = edge
    this.shared.uBulge.value = bulge
    paint.forEach((p, i) => {
      for (const [k, c] of [['uSky0', 'sky0'], ['uSky1', 'sky1'], ['uGlow', 'glow'], ['uGlowAt', 'glowAt']]) this.shared[k].value[i].set(...p[c])
      for (const [k, c] of [['uA', 'a'], ['uB', 'b'], ['uC', 'c'], ['uDull', 'dull'], ['uSpark', 'spark'], ['uDeep', 'deep']]) u[k].value[i].set(...p[c])
    })
    u.uFrom.value = ix[s.from]; u.uTo.value = ix[s.to]; u.uMix.value = s.m
    u.uLit.value.set(...s.lit); u.uCut.value.set(...this.cut)
    u.uShare.value = 1 + 0.24 * Math.min(2, this.cut.reduce((a, b) => a + b, 0)) * s.play
    u.uFlow.value = this.flow; u.uFreq.value = s.freq; u.uPulse.value = s.pulse * live;
    u.uSway.value = s.sway * live; u.uSwirl.value = s.swirl;
    u.uKick.value = Math.min(0.55, Math.abs(this.vel) * 0.16) * live * s.sway
    u.uR.value = s.r; u.uFog0.value = s.fog[0]; u.uFog1.value = s.fog[1]
    u.uHold.value = s.hold
    u.uCurtain.value = s.curtain; u.uClear.value.set(...s.clear); u.uTop.value = (130 - (this.tall ? 0 : 60) * s.hold) / this.h; u.uHush.value = s.hush
    this.strands.curtain.visible = s.curtain > 0.01

    if (pointer) this.aim.set(pointer[0], pointer[1])
    else this.aim.set(Math.sin(this.t * 0.42) * 0.55, Math.cos(this.t * 0.31) * 0.45)
    const soft = 1 - Math.exp(-dt * 5)
    const mx = (this.aim.x - this.ptr.x) * soft, my = (this.aim.y - this.ptr.y) * soft
    this.ptr.x += mx; this.ptr.y += my
    const stir = pointer && dt > 0 ? Math.min(1, Math.hypot(mx, my) / dt * 0.55) : 0
    this.pluck += (Math.max(stir, press ? 0.8 : 0) - this.pluck) * (1 - Math.exp(-dt * (stir > this.pluck ? 9 : 2.2)))
    u.uPtr.value.copy(this.ptr); u.uPluck.value = this.pluck * live * (s.sway > 0 ? 1 : 0)

    const w = this.world
    w.rotation.set(...s.spin); w.position.set(...s.move)
    const cam = this.cam, aspect = this.w / this.h
    cam.fov = s.fov
    const look = new Vector3(...s.look), at = new Vector3(...s.cam)
    let d = at.distanceTo(look)
    if (s.span) {
      const wide = 2 * d * Math.tan((s.fov * Math.PI) / 360) * aspect
      const need = this.tall ? Math.max(s.span, s.span * s.pack * aspect) : s.span
      if (wide < need) { at.sub(look).multiplyScalar(need / wide).add(look); d = at.distanceTo(look) }
    }
    let [sx, sy] = s.shift, roll = s.roll
    const lens = 2 * Math.tan((s.fov * Math.PI) / 360), loose = 1 - s.fill * 0.94
    if (s.hold > 0.001) {
      /* The picture is measured in pixels, so it always clears the header, the words and the plugs. */
      const p = PIC[this.tall ? 'tall' : 'wide'], top = p.h / 2 + (this.tall ? p.strip : p.band), high = top + p.h / 2 + p.band
      let pin = this.tall ? (this.view < 720 ? 130 : 152) : this.view < 520 ? 74 : 86
      const px = Math.max(this.tall ? 40 : 26, this.tall ? Math.min((s.floor - pin) / high, (this.w - 24) / (p.w + p.band * 2)) : Math.min((s.floor - pin) / (top * 2), (this.w - this.gut - this.plug - 130) / (p.w + p.strip + p.band)))
      if (this.tall) pin += Math.max(0, (s.floor - pin - high * px) * 0.42)
      const to = new Vector3(p.x, p.y, 0), away = at.clone().sub(look).setLength(this.h / (lens * px)).add(to)
      at.lerp(away, s.hold); look.lerp(to, s.hold)
      sx += ((this.tall ? 0 : 1 - (2 * (this.gut + (p.w / 2 + p.band) * px)) / this.w) - sx) * s.hold
      sy += (1 - (2 * (pin + top * px)) / this.h - sy) * s.hold
      this.px = px
    }
    if (s.fill > 0.001 && s.tv.s > 0.01) {
      const p = PIC.wide, to = new Vector3(...s.tv.p).applyEuler(w.rotation).add(w.position)
      const out = new Vector3(0, 0, 1).applyEuler(new Euler(...s.tv.r)).applyEuler(w.rotation)
      const near = Math.min(p.h / lens, p.w / (lens * aspect)) * s.tv.s * 0.955 + 0.083 * s.tv.s
      at.lerp(to.clone().addScaledVector(out, near), s.fill); look.lerp(to, s.fill)
      sx *= 1 - s.fill; sy *= 1 - s.fill; roll *= 1 - s.fill
    }
    d = at.distanceTo(look)
    at.x += this.ptr.x * s.par * loose * Math.min(1, d / 10) * live
    at.y += this.ptr.y * s.par * loose * 0.6 * Math.min(1, d / 10) * live
    cam.position.copy(at)
    cam.up.set(Math.sin(roll), Math.cos(roll), 0)
    cam.lookAt(look)
    cam.aspect = aspect
    cam.updateProjectionMatrix()
    cam.projectionMatrix.elements[8] = -sx
    cam.projectionMatrix.elements[9] = -sy
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    u.uAspect.value = aspect
    /* Pull and slack are set in pixels too, so a loose plug looks the same on every screen. */
    if (this.tall) { u.uPull.value.set(0, (this.view < 720 ? 24 : 34) / this.px, 0.1); u.uSag.value.set(26 / this.px, 0, 0); u.uEnd.value = SEAT * (1 - 26 / this.px / (13 - seatsAt(true)[0][1])) }
    else { u.uPull.value.set(-86 / this.px, -26 / this.px, 0.2); u.uSag.value.set(0, -54 / this.px, 0); u.uEnd.value = SEAT * (1 - (this.plug * 0.5) / this.px / (19 + seatsAt(false)[0][0])) }
    u.uPx.value = (2 * Math.tan((s.fov * Math.PI) / 360)) / (this.h * this.dpr)

    for (const name of SPOTS) {
      const q = s[name]
      if (q.s < 0.004) {
        const idle = this.props[name]
        if (!idle) continue
        idle.visible = idle.userData.prime > 0
        if (idle.visible) { idle.userData.prime--; idle.position.set(...s.look); idle.scale.setScalar(1e-4) }
        continue
      }
      const o = this.need(name)
      o.visible = true
      const bob = name === 'tv' ? 0 : live
      o.position.set(q.p[0], q.p[1] + Math.sin(this.t * 0.9 + q.p[0]) * 0.04 * bob, q.p[2])
      o.rotation.set(q.r[0] + Math.sin(this.t * 0.7) * 0.012 * bob, q.r[1] + Math.sin(this.t * 0.5 + 1) * 0.02 * bob, q.r[2])
      o.scale.setScalar(q.s)
    }
    if (this.props.tv?.visible) this.props.tv.userData.live(dt, this.t * live, s, this)
    else if (this.props.cards?.visible) this.props.tv.userData.film.run(true)
    else this.props.tv?.userData.ui.rest?.()
    this.box.userData.lamps(carry, this.t * live)

    this.renderer.render(this.scene, cam)
    /* The plugs follow their cable ends: in the strip, or pulled out of it. */
    const project = (p) => { const v = p.applyMatrix4(w.matrixWorld).project(cam); return [(v.x + 1) * 0.5 * this.w, (1 - v.y) * 0.5 * this.h] }
    this.tagAt = s.tags > 0.01 ? seatsAt(this.tall).map((p, i) => [...project(new Vector3(...p).addScaledVector(u.uPull.value, this.cut[i])), this.cut[i]]) : null
    /* Three corners of the picture carry the live screen drawn over it. */
    const t = this.props.tv
    this.picAt = s.ui > 0.01 && t?.visible ? [[-1, 1], [1, 1], [-1, -1]].map(([a, b]) => { const v = new Vector3(a * PIC.wide.w / 2, b * PIC.wide.h / 2, 0.09).applyMatrix4(t.matrixWorld).project(cam); return [(v.x + 1) * 0.5 * this.w, (1 - v.y) * 0.5 * this.h] }) : null
    return Math.abs(y - this.y) > 0.05 || !!this.blend
  }
}
