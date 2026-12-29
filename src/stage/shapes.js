export const N = 20
export const M = 512

const FIVE = [0, 1, 2, 3, 4]
const FIFTEEN = Array.from({ length: 15 }, (_, i) => i + 5)
const WOVEN_FIVE = [2, 6, 10, 14, 18]
const WOVEN = new Array(N)
WOVEN_FIVE.forEach((slot, i) => (WOVEN[i] = slot))
FIFTEEN.forEach((id, i) => {
  WOVEN[id] = Array.from({ length: N }, (_, s) => s).filter((s) => !WOVEN_FIVE.includes(s))[i]
})

const TAU = Math.PI * 2
const lerp = (a, b, t) => a + (b - a) * t
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t) }
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }

/* A pen that draws lines and arcs, so parallel offsets stay perfectly parallel. */
class Pen {
  constructor(x, y, deg, z = 0) {
    this.x = x; this.y = y; this.a = (deg * Math.PI) / 180; this.z = z; this.w = 1
    this.pts = [{ x, y, z, nx: -Math.sin(this.a), ny: Math.cos(this.a), w: 1, s: 0 }]
  }
  put(ds) {
    const last = this.pts[this.pts.length - 1]
    this.pts.push({ x: this.x, y: this.y, z: this.z, nx: -Math.sin(this.a), ny: Math.cos(this.a), w: this.w, s: last.s + ds })
  }
  line(len, dz = 0) {
    const k = Math.max(2, Math.ceil(len / 0.08))
    const z0 = this.z
    for (let i = 1; i <= k; i++) {
      this.x += (Math.cos(this.a) * len) / k
      this.y += (Math.sin(this.a) * len) / k
      this.z = z0 + dz * smooth(i / k)
      this.put(len / k)
    }
    return this
  }
  turn(r, deg, dz = 0) {
    const t = (deg * Math.PI) / 180
    const k = Math.max(4, Math.ceil(Math.abs(t) / 0.05))
    const z0 = this.z
    for (let i = 1; i <= k; i++) {
      const d = t / k
      const chord = 2 * r * Math.sin(Math.abs(d) / 2)
      this.a += d / 2
      this.x += Math.cos(this.a) * chord
      this.y += Math.sin(this.a) * chord
      this.a += d / 2
      this.z = z0 + dz * smooth(i / k)
      this.put(Math.abs(r * t) / k)
    }
    return this
  }
  jump(x, y, deg, z = 0) {
    this.w = 0
    this.put(0.02)
    this.x = x; this.y = y; this.z = z; this.a = (deg * Math.PI) / 180
    this.put(0.5)
    this.w = 1
    this.put(0.02)
    return this
  }
  box() {
    const xs = this.pts.filter((p) => p.w).map((p) => p.x)
    const ys = this.pts.filter((p) => p.w).map((p) => p.y)
    return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  }
}

function sampleAt(pts, d) {
  let lo = 0, hi = pts.length - 1
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m].s <= d) lo = m; else hi = m }
  const a = pts[lo], b = pts[hi], t = b.s > a.s ? clamp((d - a.s) / (b.s - a.s)) : 0
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t), nx: lerp(a.nx, b.nx, t), ny: lerp(a.ny, b.ny, t), w: a.w && b.w ? 1 : 0 }
}

const shape = (fn) => {
  const d = new Float32Array(N * M * 4)
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const p = fn(i, j / (M - 1))
    d.set([p[0], p[1], p[2], p[3] ?? 1], (i * M + j) * 4)
  }
  return d
}

/* Lay parallel strands along pens. Each entry is { ids, slots, pen, gap, dx, dy }. */
const along = (bands) => {
  const of = new Array(N)
  for (const b of bands) b.ids.forEach((id, k) => (of[id] = { ...b, off: ((b.slots ? b.slots[k] : k) - (b.width - 1) / 2) * b.gap }))
  return shape((i, u) => {
    const b = of[i], pts = b.pen.pts
    const p = sampleAt(pts, u * pts[pts.length - 1].s)
    return [p.x + p.nx * b.off + (b.dx || 0), p.y + p.ny * b.off + (b.dy || 0), p.z + (b.dz || 0), p.w]
  })
}

const G = 0.1

const penFive = (s, h, x = 0, y = 0, pen) => {
  const r = Math.max(0.62 * s, 0.3), bowl = Math.min((h - s) * 0.31, (h - s - 2 * r) / 2), w = Math.max(s * 1.55, h * 0.36)
  const top = y + h - s / 2, left = x + s / 2
  const start = left + w + bowl * 0.45
  const p = pen ? pen.jump(start, top, 180) : new Pen(start, top, 180)
  const drop = h - s - 2 * bowl
  p.line(start - left - r).turn(r, 90).line(Math.max(0.01, drop - 2 * r))
  p.turn(r, 90).line(w - r - bowl * 0.35).turn(bowl, -180).line(w - bowl * 0.1)
  return p
}
const penOne = (s, h, x = 0, y = 0) => {
  const r = 0.75 * s
  const flag = 0.5 * s
  const dy = r * Math.sin((50 * Math.PI) / 180), dx = r - r * Math.cos((50 * Math.PI) / 180)
  const p = new Pen(0, 0, 40)
  p.line(flag).turn(r * 0.8, -130).line(1)
  const b = p.box()
  const oy = y + h - s * 0.1 - b[3], ox = x + s * 0.45 - b[0]
  const q = new Pen(ox, oy - s * 0.35, 40)
  q.line(flag).turn(r * 0.8, -130)
  q.line(q.y - y)
  return q
}
const penTwenty = (s, h, x = 0, y = 0) => {
  const R = s * 0.78
  const p = new Pen(x + s / 2, y + h - s / 2 - R - s * 0.12, 90)
  p.line(s * 0.12).turn(R, -180).line(s * 0.02)
  const r1 = s * 0.95
  p.turn(r1, -42)
  const r2 = s * 0.56
  const a = p.a
  const yEnd = y + s / 2
  const need = p.y - yEnd - r2 * (1 - Math.cos((132 * Math.PI) / 180))
  p.line(Math.max(0.05, need / Math.abs(Math.sin(a)))).turn(r2, 132)
  p.line(s * 1.55 + R * 0.6)
  const Rx = s * 0.82, tall = h - s - 2 * Rx
  p.line(s * 0.72, 0).turn(Rx, 90, -0.02).line(tall, -0.02).turn(Rx, 180, -0.03).line(tall, -0.06).turn(Rx, 90, -0.05)
  return p
}

const lineTo = (stops) => {
  /* Catmull-Rom through centre stops: [x, y, z]. */
  return (u) => {
    const n = stops.length - 1, f = clamp(u, 0, 0.99999) * n, k = Math.floor(f), t = f - k
    const p = [stops[Math.max(0, k - 1)], stops[k], stops[k + 1], stops[Math.min(n, k + 2)]]
    return [0, 1, 2].map((c) => 0.5 * (2 * p[1][c] + (p[2][c] - p[0][c]) * t + (2 * p[0][c] - 5 * p[1][c] + 4 * p[2][c] - p[3][c]) * t * t + (3 * p[1][c] - p[0][c] - 3 * p[2][c] + p[3][c]) * t * t * t))
  }
}

/* The question: 5 lines write a 5, 15 lines write a 15. */
function equation(tall) {
  const H = 5.5
  const five = penFive(0.5, H, 0, 0)
  const one = penOne(1.5, H, 0, 0)
  const b1 = one.box()
  const fifteen = penFive(1.5, H, b1[1] + 1.12, 0, one)
  const b5 = five.box(), b15 = fifteen.box()
  const w5 = b5[1] - b5[0], w15 = b15[1] - b15[0]
  if (tall) {
    return {
      data: along([
        { ids: FIVE, width: 5, gap: G, pen: five, dx: -w5 / 2 - 1.5, dy: 0.7 },
        { ids: FIFTEEN, width: 15, gap: G, pen: fifteen, dx: -b15[0] - w15 / 2, dy: -H - 0.55 },
      ]),
      plus: [1.9, 0.7 + H / 2, 0], equals: null, ask: null,
    }
  }
  const total = w5 + 2.6 + w15 + 0.8 + 2.4 + 2.6
  const x0 = -total / 2
  return {
    data: along([
      { ids: FIVE, width: 5, gap: G, pen: five, dx: x0 - b5[0], dy: -H / 2 },
      { ids: FIFTEEN, width: 15, gap: G, pen: fifteen, dx: x0 + w5 + 2.6 - b15[0], dy: -H / 2 },
    ]),
    plus: [x0 + w5 + 1.2, 0, 0],
    equals: [x0 + w5 + 2.6 + w15 + 2, 0, 0],
    ask: [x0 + w5 + 2.6 + w15 + 4.6, 0, 0],
  }
}

/* One network, stuck: five lines curl into a loading ring. The other fifteen hang back, unused. */
const ring = shape((i, u) => {
  if (i < 5) {
    const r = 1.75 + (i - 2) * 0.13, a = -u * TAU * 0.8 + Math.PI / 2
    return [Math.cos(a) * r, Math.sin(a) * r, 0]
  }
  const k = i - 5
  return [lerp(-26, 26, u), 6 + k * 0.24 + Math.sin(u * 9 + k * 0.1) * 0.35, -9 - k * 0.35]
})
/* Fifteen idle lines, slack on the floor. Five still working above them. */
const idle = shape((i, u) => {
  if (i < 5) return [2.5 + (i - 2) * 0.13 + Math.sin(u * 4) * 0.18, lerp(11, -9, u), -1.2]
  const k = i - 5, h1 = hash(i), h2 = hash(i + 40)
  const a = u * TAU * (1.6 + h1 * 1.3) + h2 * TAU
  const r = 1.2 + h1 * 1.7 + Math.sin(u * TAU * 2 + h2 * 9) * 0.5
  const ex = Math.pow(Math.abs(u - 0.5) * 2, 6) * 9 * Math.sign(u - 0.5)
  return [Math.cos(a) * r * 1.5 + ex, -1.55 + k * 0.035 + Math.sin(a * 2 + k) * 0.12, Math.sin(a) * r * 0.75 + 0.3]
})

/* Both networks plug into the device and leave as one ribbon. */
const plug = shape((i, u) => {
  const inA = lineTo([[-24, -1.2, -15], [-14, -1.7, -8], [-6.4, -0.75, -2.2], [-2.7, 0.02, -0.38], [-1.2, 0, -0.38]])
  const inB = lineTo([[-24, -6.6, 6], [-13, -4.2, 3.2], [-6, -1.7, 1.3], [-2.7, -0.06, 0.42], [-1.2, 0, 0.42]])
  const out = lineTo([[0, 0, 0], [1.9, 0, 0], [5.2, 0.35, 0], [11, 1.6, -2.5], [24, 0.4, -9]])
  const split = 0.52
  if (u < split) {
    const t = u / split, c = (i < 5 ? inA : inB)(t)
    const n = i < 5 ? 5 : 15, k = (i < 5 ? i : i - 5) - (n - 1) / 2
    const flat = smooth((t - 0.45) / 0.4)
    const tilt = lerp(i < 5 ? 1.2 : 1.45, 0, flat)
    const g = lerp(0.13, i < 5 ? 0.075 : 0.058, smooth((t - 0.3) / 0.5))
    return [c[0], c[1] + Math.sin(tilt) * k * g + Math.sin(t * 6 + 1) * 0.15 * (1 - flat), c[2] + Math.cos(tilt) * k * g]
  }
  const t = (u - split) / (1 - split), c = out(t), k = WOVEN[i] - 9.5
  const g = lerp(0.075, 0.13, smooth(t * 3 - 0.4)), tilt = smooth(t * 1.6 - 0.35) * 1.15
  return [c[0], c[1] + Math.sin(tilt) * k * g, c[2] + Math.cos(tilt) * k * g]
})

/* Riding inside the cable: two bundles twist into one ring of twenty. */
const tunnel = shape((i, u) => {
  const x = lerp(-34, 40, u), t = smooth((u - 0.12) / 0.55)
  const apart = i < 5 ? Math.PI / 2 + (i - 2) * 0.2 : -Math.PI / 2 + (i - 12) * 0.2
  const even = (WOVEN[i] / N) * TAU + Math.PI / 2 - 2 * (TAU / N)
  let d = even - apart
  d = Math.atan2(Math.sin(d), Math.cos(d))
  const a = apart + d * t + x * 0.055
  const r = lerp(1.55, 1.2, t) + Math.sin(x * 0.4 + a * 2) * 0.14
  return [x, Math.sin(a) * r, Math.cos(a) * r]
})

const twenty = (() => {
  const s = 2.0, H = 6.7
  const pen = penTwenty(s, H, 0, 0), b = pen.box()
  return along([{ ids: [...FIVE, ...FIFTEEN], slots: WOVEN, width: 20, gap: G, pen, dx: -(b[0] + b[1]) / 2, dy: -H / 2 }])
})()

/* Twenty nested play buttons. */
const play = shape((i, u) => {
  const s = WOVEN[i], R = 0.55 + s * 0.17, z = -s * 0.16
  const round = 0.32, sides = 3
  const f = ((u * 0.9999 + 0.5 / 3) % 1) * sides, k = Math.floor(f), t = f - k
  const ang = (q) => (q / sides) * TAU
  const A = [Math.cos(ang(k)), Math.sin(ang(k))], B = [Math.cos(ang(k + 1)), Math.sin(ang(k + 1))]
  const C = [Math.cos(ang(k + 2)), Math.sin(ang(k + 2))], P = [Math.cos(ang(k - 1)), Math.sin(ang(k - 1))]
  const bez = (a, b, c, q) => [0, 1].map((e) => (1 - q) * (1 - q) * a[e] + 2 * q * (1 - q) * b[e] + q * q * c[e])
  const mid = (a, b, q) => [lerp(a[0], b[0], q), lerp(a[1], b[1], q)]
  let p
  if (t < round / 2) p = bez(mid(A, P, round / 2), A, mid(A, B, round / 2), 0.5 + t / round)
  else if (t > 1 - round / 2) p = bez(mid(B, A, round / 2), B, mid(B, C, round / 2), (t - 1 + round / 2) / round)
  else p = mid(A, B, t)
  return [p[0] * R + 0.12, p[1] * R, z]
})

/* Twenty screen frames, one behind the other, like a hall leading to the TV. */
const hall = (tall) => shape((i, u) => {
  const s = WOVEN[i], q = s / 19
  const w = 2.62 + (tall ? q * 0.55 : q * 1.5 + q * q * 1.6), h = 1.52 + (tall ? q * 3.4 + q * q * 2.2 : q * 0.95 + q * q * 1.3), r = 0.16 + q * 0.5
  const z = 0.02 + (tall ? q * 1.6 : q * 1.2 + q * q * 3.4)
  const per = [2 * (w - r), (Math.PI / 2) * r, 2 * (h - r), (Math.PI / 2) * r]
  const tot = (per[0] + per[1] + per[2] + per[3]) * 2
  let d = ((u * 0.9999 + 0.0) % 1) * tot, k = 0
  const seq = [...per, ...per]
  while (d > seq[k]) { d -= seq[k]; k++ }
  const c = [[-w + r, h, 1, 0], [w - r, h - r, 0, 1], [w, h - r, 0, -1], [w - r, -h + r, 1, 0], [w - r, -h, -1, 0], [-w + r, -h + r, 0, -1], [-w, -h + r, 0, 1], [-w + r, h - r, -1, 0]][k]
  if (k % 2 === 0) return [c[0] + c[2] * d, c[1] + c[3] * d, z]
  const base = { 1: Math.PI / 2, 3: 0, 5: -Math.PI / 2, 7: Math.PI }[k]
  const t = base - d / r
  return [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r, z]
})

/* Lines lean back and rise like steam behind the phones. */
const drift = shape((i, u) => {
  const k = i - 9.5
  return [k * 0.62 + Math.sin(u * 5 + k * 0.32) * 1.5, lerp(-11, 11, u), -5 - Math.cos(k * 0.4 + u * 3) * 2.2]
})

/* A city by the lagoon, drawn one line per row: roofs, water tanks, palms and masts. */
const BLOCKS = [
  [1.5, 0.8, 'gable'], [0.9, 1.7, 'tank'], [0.5, 1.5, 'mast'], [1.2, 1.1, 'hip'], [0.8, 2.5, 'step'], [0.45, 1.1, 'palm'], [1.3, 1.4, 'tank'],
  [0.7, 3.0, 'flat'], [1.6, 0.9, 'hip'], [0.45, 1.3, 'palm'], [0.9, 2.1, 'tank'], [1.1, 1.3, 'gable'], [0.5, 2.2, 'mast'], [0.8, 2.7, 'tank'], [1.4, 1.0, 'flat'],
]
const roof = (kind, t, h) => {
  const c = Math.abs(t - 0.5) * 2
  if (kind === 'mast') return c < 0.16 ? h + 1.5 : c < 0.42 && ((t * 40) | 0) % 2 ? h * 0.5 : 0.35
  if (kind === 'palm') return c < 0.14 ? h + 0.15 : c < 0.95 ? h + 0.42 - c * c * 0.75 - (((t * 14) | 0) % 2) * 0.12 : 0.3
  if (kind === 'tank') return t > 0.52 && t < 0.86 ? h + 0.36 : h
  if (kind === 'step') return t > 0.24 && t < 0.76 ? h + 0.42 : h
  if (kind === 'gable') return h + 0.5 * (1 - c)
  if (kind === 'hip') return h + 0.34 * Math.min(1, (1 - c) * 2.2)
  return h
}
const wrap = (x, n) => ((x % n) + n) % n
const city = shape((i, u) => {
  if (i >= 5 && i < 12) {
    const k = i - 5, x = lerp(-17, 17, u)
    return [x, -2.75 + k * 0.17 + Math.sin(x * (1.5 - k * 0.12) + k * 1.9) * (0.1 - k * 0.009), 4.2 - k * 1.05]
  }
  if (i < 5) {
    const x = lerp(-20, 20, u), z = -4.4 - i * 0.1
    if (i === 0) return [x, -0.86, z]
    if (i === 1) return [x, wrap(x, 2.6) < 0.24 ? -2.1 : -1.12, z + 0.02]
    if (i === 2) return [x, -1.02, z + 0.12]
    if (i === 3) { const m = wrap(x, 2.6); return [x, m < 0.1 ? 0.15 : m < 0.5 ? 0.12 - (m > 0.42 ? 0.06 : 0) : -0.86, z - 0.05, m < 0.5 || m > 2.58 ? 1 : 0] }
    const m = wrap(x + 1, 4.7)
    return [x, m < 1.35 ? (m > 1.1 ? -0.62 : -0.36) : -0.86, z + 0.1, m < 1.36 || m > 4.66 ? 1 : 0]
  }
  const k = i - 12, depth = -7 - k * 2.2, wide = 17 + k * 3.4, x = lerp(-wide, wide, u)
  let at = -wide - hash(k) * 3, n = Math.floor(hash(k + 9) * BLOCKS.length), y = 0
  for (let g = 0; g < 240; g++) {
    const [w0, h0, kind] = BLOCKS[(n + g * 4) % BLOCKS.length]
    const tallest = k > 3 ? 1 : 0.62
    const w = w0 * (1.1 + k * 0.1), gap = 0.05 + hash(g + k * 31) * 0.35
    if (x < at + w) {
      const centre = Math.exp(-Math.pow((at - (hash(k + 3) - 0.5) * 12) / (6 + k * 1.6), 2))
      y = x < at ? 0.25 : roof(kind, (x - at) / w, h0 * tallest * (0.62 + centre * (0.35 + k * 0.14)))
      break
    }
    at += w + gap
  }
  return [x, -1.7 + y + k * 0.16, depth]
})

/* The woven K. Five lines rise from the foot to the arm, fifteen fall from the top to the leg, and they pass over and under each other. */
const mark = (() => {
  const h = 6.4, W = 1.68, turn = Math.PI / 5, R = 0.98, bend = 0.96, left = -2.57, x0 = left + W / 2
  const group = W / 3, sin = Math.sin(turn), cos = Math.cos(turn), leg = h / 2 - bend
  const offset = (i) => (i < 5 ? (i - 2) * 0.325 : (Math.floor((i - 5) / 5) - 1) * group + ((i - 5) % 5 - 2) * 0.092)
  const beat = (v) => clamp(Math.cos(Math.PI * v) * 1.7, -1, 1)
  const cx = x0 + R, cy = bend
  return shape((i, u) => {
    const five = i < 5, o = offset(i), r = R - o, arc = r * turn
    const ex = cx - r * cos, ey = cy - r * sin, run = (ey + h / 2) / cos
    const s = u * (leg + arc + run)
    let x = x0 + o, y = h / 2 - s
    if (s > leg + arc) { const d = s - leg - arc; x = ex + d * sin; y = ey - d * cos } else if (s > leg) { const a = (s - leg) / r; x = cx - r * Math.cos(a); y = cy - r * Math.sin(a) }
    /* where this point sits across the other ribbon, which is the mirror image of this one */
    const my = -y, mx = (x - cx) * cos + (my - cy) * sin
    const across = x > cx - R * 1.02 && my < cy ? mx + R : 9
    const near = smooth((1.25 - Math.abs(across)) * 2.4)
    const z = five ? -beat(across / group) * (i % 2 ? 1 : -1) : beat(across / 0.325) * (Math.floor((i - 5) / 5) % 2 ? 1 : -1)
    return [x, five ? -y : y, z * near * 0.14, five ? 2.3 : 1]
  })
})()

const far = shape((i, u) => {
  const k = WOVEN[i] - 9.5
  return [lerp(-18, 18, u), k * 0.16 + Math.sin(u * 5.2) * 1.1, Math.sin(u * 3.1 + 0.6) * 2 - 2 + Math.sin(u * 5 + k * 0.1) * 0.5]
})

const two = shape((i, u) => {
  const five = i < 5, k = five ? i - 2 : i - 12
  const x = lerp(-18, 18, u)
  return [x, (five ? 1.7 : -1.05) + k * 0.13 + Math.sin(u * 5 + (five ? 0 : 1.6)) * 0.45, five ? -0.6 : 0.4]
})

/* Narrow strips laid side by side until they read as one wide cloth. */
const cloth = shape((i, u) => {
  const k = WOVEN[i] - 9.5, x = lerp(-12, 12, u)
  return [x, k * 0.245 + Math.sin(x * 0.5) * 0.35, Math.sin(x * 0.62 + k * 0.1) * 0.9 + Math.cos(k * 0.3 + x * 0.22) * 0.5]
})
const strips = shape((i, u) => {
  const k = WOVEN[i] - 9.5, x = lerp(-15, 15, u)
  return [x, k * 0.62 + Math.sin(x * 0.4 + k) * 0.2, Math.sin(k * 2.3) * 2.2 + Math.sin(x * 0.5 + k) * 0.5]
})

export function buildShapes(tall) {
  const eq = equation(tall)
  const list = { eq: eq.data, ring, idle, plug, tunnel, twenty, play, hall: hall(tall), drift, city, mark, far, two, cloth, strips }
  const names = Object.keys(list), data = new Float32Array(names.length * N * M * 4)
  names.forEach((n, i) => data.set(list[n], i * N * M * 4))
  return { data, rows: names.length * N, index: Object.fromEntries(names.map((n, i) => [n, i])), eq }
}
