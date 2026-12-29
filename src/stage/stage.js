import { Group, NeutralToneMapping, PerspectiveCamera, Scene, Vector2, Vector3, WebGLRenderer } from 'three'
import { Strands, pair, skyQuad } from './strands.js'
import { device, phone, signs, studio, tv } from './props.js'

const HIDE = { p: [0, 0, 0], r: [0, 0, 0], s: 0 }

export const REST = {
  shape: 'eq', cam: [0, 0, 14], look: [0, 0, 0], shift: [0, 0], fov: 35, roll: 0, span: 0, pack: 1.8, spin: [0, 0, 0], move: [0, 0, 0],
  sky0: '#2a1fd0', sky1: '#1a1199', glow: '#4a35ff', glowAt: [0.5, 0.5, 0.6],
  a: '#ff5b1f', b: '#ffb3e6', dull: '#5b54b0', spark: '#ffffff', deep: '#140b66',
  litA: 1, litB: 1, flow: 0.12, freq: 3, pulse: 0.9, stall: 0, sway: 1, swirl: 0.8, whirl: 0, r: 0.046, fog: [16, 70], curtain: 0, signs: 0, clear: [-0.2, -0.2], hush: 0, par: 0.55,
  box: HIDE, tv: HIDE, ph1: HIDE, ph2: HIDE, ph3: HIDE,
}

const COLOURS = new Set(['sky0', 'sky1', 'glow', 'a', 'b', 'dull', 'spark', 'deep'])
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
    for (const p of ['box', 'tv', 'ph1', 'ph2', 'ph3']) if (k[p]) full[p] = { ...last[p], ...k[p] }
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
    this.signs = signs()
    this.world.add(this.strands.curtain, this.strands.mesh, this.box, this.signs)
    this.scene.add(this.world)
    this.scene.environment = studio(this.renderer)
    this.scene.environmentIntensity = 0.8
    this.props = { box: this.box }
    this.keys = []
    this.t = 0
    this.flow = 0
    this.whirl = 0
    this.y = null
    this.vel = 0
    this.ptr = new Vector2()
    this.aim = new Vector2()
    this.pluck = 0
    this.still = false
    this.blend = null
    this.dpr = 1
  }

  /* Phones and the TV are only built on pages that show them. */
  need(name) {
    if (this.props[name]) return this.props[name]
    const o = name === 'tv' ? tv() : phone({ ph1: 'monitor', ph2: 'combine', ph3: 'film' }[name])
    this.props[name] = o
    this.world.add(o)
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
    const next = ['tv', 'ph1', 'ph2', 'ph3'].find((n) => !this.props[n] && this.keys.some((k) => k[n].s > 0))
    if (!next) return false
    const o = this.need(next)
    o.userData.ui.draw(0)
    this.renderer.initTexture(o.userData.ui.t)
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
    this.blend = { from: { ...s, from: 'far', to: 'far', m: 0, signs: 0, cam: [s.cam[0] - 6, s.cam[1], s.cam[2] * 0.6] }, paint: [0, 0].map(() => this.colours(this.rooms[0], this.y)), t: 0, long: 2.1 }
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
    this.flow += s.flow * dt * (1 + rush * 3.2) * live
    this.whirl += s.whirl * dt * live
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
    this.shared.uEdge.value = edge
    this.shared.uBulge.value = bulge
    paint.forEach((p, i) => {
      for (const [k, c] of [['uSky0', 'sky0'], ['uSky1', 'sky1'], ['uGlow', 'glow'], ['uGlowAt', 'glowAt']]) this.shared[k].value[i].set(...p[c])
      for (const [k, c] of [['uA', 'a'], ['uB', 'b'], ['uDull', 'dull'], ['uSpark', 'spark'], ['uDeep', 'deep']]) u[k].value[i].set(...p[c])
    })
    u.uFrom.value = ix[s.from]; u.uTo.value = ix[s.to]; u.uMix.value = s.m
    u.uLitA.value = s.litA; u.uLitB.value = s.litB
    u.uFlow.value = this.flow; u.uFreq.value = s.freq; u.uPulse.value = s.pulse * live; u.uStall.value = s.stall
    u.uSway.value = s.sway * live; u.uSwirl.value = s.swirl; u.uSpin.value = this.whirl % (Math.PI * 2)
    u.uKick.value = Math.min(0.55, Math.abs(this.vel) * 0.16) * live * s.sway
    u.uR.value = s.r; u.uFog0.value = s.fog[0]; u.uFog1.value = s.fog[1]
    u.uCurtain.value = s.curtain; u.uClear.value.set(...s.clear); u.uTop.value = 130 / this.h; u.uHush.value = s.hush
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
    at.x += this.ptr.x * s.par * Math.min(1, d / 10) * live
    at.y += this.ptr.y * s.par * 0.6 * Math.min(1, d / 10) * live
    cam.position.copy(at)
    cam.up.set(Math.sin(s.roll), Math.cos(s.roll), 0)
    cam.lookAt(look)
    cam.aspect = aspect
    cam.updateProjectionMatrix()
    cam.projectionMatrix.elements[8] = -s.shift[0]
    cam.projectionMatrix.elements[9] = -s.shift[1]
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    u.uAspect.value = aspect
    u.uPx.value = (2 * Math.tan((s.fov * Math.PI) / 360)) / (this.h * this.dpr)

    for (const name of ['box', 'tv', 'ph1', 'ph2', 'ph3']) {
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
      if (o.userData.ui && (!this.still || !o.userData.drawn) && (this.t - (o.userData.last ?? -1) > (this.w < 860 ? 0.062 : 0.031))) {
        o.userData.ui.draw(this.still ? 2 : this.t); o.userData.last = this.t; o.userData.drawn = true
      }
    }
    this.box.userData.lamps(s.litA, s.litB, this.t * live)

    this.signs.visible = s.signs > 0.01
    if (this.signs.visible) {
      const e = this.strands.eq, g = this.signs.userData
      for (const k of ['plus', 'equals', 'ask']) {
        g[k].visible = !!e[k]
        if (e[k]) { g[k].position.set(...e[k]); g[k].scale.setScalar(s.signs); }
      }
      g.plus.rotation.z = (1 - s.signs) * 2
      g.ask.rotation.set(0, Math.sin(this.t * 0.8) * 0.28 * live, Math.sin(this.t * 1.1) * 0.05 * live)
    }
    this.renderer.render(this.scene, cam)
    return Math.abs(y - this.y) > 0.05 || !!this.blend
  }
}
