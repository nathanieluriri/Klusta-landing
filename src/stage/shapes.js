/* Three networks, seven lines each: 0 to 6 Wi-Fi, 7 to 13 Ethernet, 14 to 20 mobile data. */
export const NETS = 3
export const EACH = 7
export const N = NETS * EACH
export const M = 512

const net = (i) => Math.floor(i / EACH)
const lane = (i) => (i % EACH) - (EACH - 1) / 2
const slot = (i) => (i % EACH) * NETS + net(i)
const woven = (i) => slot(i) - (N - 1) / 2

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

/* The word LIVE, written by all the lines side by side. */
const live = (() => {
  const G = 0.068, s = G * N, H = 5.6, r = s * 0.55, gap = 0.62
  const pen = new Pen(s / 2, H, -90)
  pen.line(H - s / 2 - r).turn(r, 90).line(s * 0.95)
  let x = pen.x + gap
  pen.jump(x + s / 2, H, -90).line(H)
  x += s + gap * 0.7
  const lean = 72, rad = (lean * Math.PI) / 180
  const drop = (H - s / 2 - r * (1 - Math.cos(rad))) / Math.sin(rad)
  pen.jump(x + s / 2, H, -lean).line(drop).turn(r, lean * 2).line(drop)
  x = pen.x + s / 2 + gap * 0.75
  const arm = s * 1.25
  pen.jump(x + s / 2 + r + arm, H - s / 2, 180).line(arm).turn(r, 90).line(H - s - 2 * r).turn(r, 90).line(arm)
  pen.jump(x + s + 0.1, H / 2, 0).line(r + arm - s / 2 - 0.35)
  const b = pen.box(), pts = pen.pts, long = pts[pts.length - 1].s
  return shape((i, u) => {
    const p = sampleAt(pts, u * long), o = woven(i) * G
    return [p.x + p.nx * o - (b[0] + b[1]) / 2, p.y + p.ny * o - H / 2, p.z, p.w]
  })
})()

const lineTo = (stops) => {
  /* Catmull-Rom through centre stops: [x, y, z]. */
  return (u) => {
    const n = stops.length - 1, f = clamp(u, 0, 0.99999) * n, k = Math.floor(f), t = f - k
    const p = [stops[Math.max(0, k - 1)], stops[k], stops[k + 1], stops[Math.min(n, k + 2)]]
    return [0, 1, 2].map((c) => 0.5 * (2 * p[1][c] + (p[2][c] - p[0][c]) * t + (2 * p[0][c] - 5 * p[1][c] + 4 * p[2][c] - p[3][c]) * t * t + (3 * p[1][c] - p[0][c] - 3 * p[2][c] + p[3][c]) * t * t * t))
  }
}

/* The live picture with its Klusta strip. Three cables plug into the strip, then their lines run round the picture as its frame. */
export const PIC = {
  wide: { x: 3.1, y: 0, w: 10, h: 5.625, strip: 0.74, s: 1, gap: 0.11, g: 0.024, thin: 0.21, seats: [1.72, 0, -1.72] },
  tall: { x: 0, y: 0, w: 4.7, h: 2.644, strip: 0.46, s: 0.47, gap: 0.07, g: 0.0165, thin: 0.17, seats: [-1.6, 0, 1.6] },
}
for (const p of Object.values(PIC)) p.band = p.gap + 20 * p.g
/* Where along each line its plug sits. */
export const SEAT = 0.36

export const seatsAt = (tall) => {
  const p = PIC[tall ? 'tall' : 'wide']
  return p.seats.map((q) => (tall ? [q, p.y + p.h / 2 + p.strip, 0] : [p.x - p.w / 2 - p.strip, q, 0]))
}
const feed = (tall) => {
  const p = PIC[tall ? 'tall' : 'wide'], mid = p.gap + 10 * p.g, r = mid + 0.09, seats = seatsAt(tall), side = tall ? -1 : 1
  const pen = tall ? new Pen(p.x, p.y + p.h / 2 + p.strip / 2, 180) : new Pen(p.x - p.w / 2 - p.strip / 2, p.y, 90)
  const near = tall ? p.w / 2 + mid : p.h / 2 + mid, far = tall ? p.h + p.strip / 2 + mid : p.w + p.strip / 2 + mid, turn = tall ? 90 : -90
  pen.line(near - r).turn(r, turn).line(far - 2 * r).turn(r, turn).line(near * 2 - 2 * r).turn(r, turn).line(far - 2 * r).turn(r, turn).line(near - r)
  const pts = pen.pts, long = pts[pts.length - 1].s
  return shape((i, u) => {
    const k = net(i), m = lane(i), [sx, sy] = seats[k]
    if (u <= SEAT) {
      const t = u / SEAT
      if (tall) {
        const y = lerp(13, sy, t), close = smooth((6.4 - y) / 3), away = clamp((y - 4) / 8)
        return [sx * (1 + away * 0.5) + m * lerp(0.13, 0.066, close) + Math.sin(y * 0.8 + k * 2) * 0.14 * (1 - close), y, lerp([-0.8, 0, 0.5][k], 0, close)]
      }
      const x = lerp(-30, sx, t), close = smooth((x + 7.4) / 3.2), away = clamp((-6 - x) / 12)
      return [x, sy * (1 + away * 0.6) + m * lerp(0.15, 0.074, close) + Math.sin(x * 0.55 + k * 2.1) * 0.3 * (1 - close), lerp([-1.6, -0.3, 0.7][k], 0, close)]
    }
    const v = (u - SEAT) / (1 - SEAT), o = woven(i) * p.g * side, q = sampleAt(pts, Math.max(0, (v - 0.04) / 0.96) * long)
    const x = q.x + q.nx * o, y = q.y + q.ny * o, t = clamp(v / 0.04)
    return [lerp(sx + (tall ? m * 0.066 : 0), x, t), lerp(sy + (tall ? 0 : m * 0.074), y, t), 0, lerp(1, p.thin, smooth(t * 3))]
  })
}

/* Only the venue Wi-Fi feeds the picture. The other two networks lie on the floor, paid for and unused. */
const solo = (tall) => {
  const run = lineTo(tall ? [[-0.6, 12, -2], [0.7, 8, -1.6], [-0.5, 5, -1.1], [0, 2.4, -0.7], [0, 0, -0.5]] : [[-1.6, 8, -2.6], [0.7, 4.7, -2], [0.6, 2.1, -1.4], [1.8, 0.2, -0.95], [3.6, 0, -0.85]])
  const cx = tall ? 0 : 3.6, wide = tall ? 1 : 1.5
  return shape((i, u) => {
    if (i < EACH) {
      const p = run(u), m = lane(i) * 0.13, flat = tall ? 1 : 1 - smooth((u - 0.45) / 0.3)
      return [p[0] + m * flat, p[1] + m * (1 - flat), p[2]]
    }
    const k = i - EACH, h1 = hash(i), h2 = hash(i + 40)
    const a = u * TAU * (1.6 + h1 * 1.3) + h2 * TAU
    const r = 1.2 + h1 * 1.5 + Math.sin(u * TAU * 2 + h2 * 9) * 0.45
    const ex = Math.pow(Math.abs(u - 0.5) * 2, 6) * 9 * Math.sign(u - 0.5)
    return [cx + Math.cos(a) * r * wide + ex, -2.45 + k * 0.035 + Math.sin(a * 2 + k) * 0.1, Math.sin(a) * r * 0.75 + 0.9]
  })
}

/* All three networks plug into the device and leave as one ribbon. */
const plug = (() => {
  const ins = [
    lineTo([[-24, 0.6, -17], [-14, -0.6, -9.5], [-6.4, -0.4, -3], [-2.7, 0.02, -0.72], [-1.2, 0, -0.68]]),
    lineTo([[-24, 2.6, -3], [-14, 0.8, -2.2], [-6.6, 0.35, -0.5], [-2.7, 0, 0], [-1.2, 0, 0]]),
    lineTo([[-24, -6.6, 6], [-13, -4.2, 3.6], [-6, -1.7, 1.9], [-2.7, -0.06, 0.74], [-1.2, 0, 0.68]]),
  ]
  const out = lineTo([[0, 0, 0], [1.9, 0, 0], [5.2, 0.35, 0], [11, 1.6, -2.5], [24, 0.4, -9]])
  const split = 0.52
  return shape((i, u) => {
    if (u < split) {
      const t = u / split, c = ins[net(i)](t), m = lane(i)
      const flat = smooth((t - 0.45) / 0.4), tilt = lerp(1.3, 0, flat), g = lerp(0.13, 0.06, smooth((t - 0.3) / 0.5))
      return [c[0], c[1] + Math.sin(tilt) * m * g + Math.sin(t * 6 + 1 + net(i)) * 0.15 * (1 - flat), c[2] + Math.cos(tilt) * m * g]
    }
    const t = (u - split) / (1 - split), c = out(t), k = woven(i)
    const g = lerp(0.072, 0.125, smooth(t * 3 - 0.4)), tilt = smooth(t * 1.6 - 0.35) * 1.15
    return [c[0], c[1] + Math.sin(tilt) * k * g, c[2] + Math.cos(tilt) * k * g]
  })
})()

/* Riding inside the cable: three bundles twist into one ring. */
const tunnel = shape((i, u) => {
  const x = lerp(-34, 40, u), t = smooth((u - 0.12) / 0.55)
  const apart = Math.PI / 2 - net(i) * (TAU / 3) + lane(i) * 0.17
  const even = Math.PI / 2 - (slot(i) / N) * TAU
  const d = Math.atan2(Math.sin(even - apart), Math.cos(even - apart))
  const a = apart + d * t + x * 0.055
  const r = lerp(1.55, 1.2, t) + Math.sin(x * 0.4 + a * 2) * 0.14
  return [x, Math.sin(a) * r, Math.cos(a) * r]
})

/* Lines lean back and rise like steam behind the phones. */
const drift = shape((i, u) => {
  const k = i - 10
  return [k * 0.6 + Math.sin(u * 5 + k * 0.32) * 1.5, lerp(-11, 11, u), -5 - Math.cos(k * 0.4 + u * 3) * 2.2]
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

/* The woven K. Wi-Fi rises from the foot to the arm, the other two fall from the top to the leg, and they pass over and under each other. */
const mark = (() => {
  const h = 6.4, W = 1.68, turn = Math.PI / 5, R = 0.98, bend = 0.96, left = -2.57, x0 = left + W / 2
  const sin = Math.sin(turn), cos = Math.cos(turn), leg = h / 2 - bend, rise = 0.235
  const offset = (i) => (i < EACH ? lane(i) * rise : (net(i) - 1.5) * (W / 2) + lane(i) * 0.104)
  const beat = (v) => clamp(Math.cos(Math.PI * v) * 2.2, -1, 1)
  const cx = x0 + R, cy = bend
  return shape((i, u) => {
    const up = i < EACH, o = offset(i), r = R - o, arc = r * turn
    const ex = cx - r * cos, ey = cy - r * sin, run = (ey + h / 2) / cos
    const s = u * (leg + arc + run)
    let x = x0 + o, y = h / 2 - s
    if (s > leg + arc) { const d = s - leg - arc; x = ex + d * sin; y = ey - d * cos } else if (s > leg) { const a = (s - leg) / r; x = cx - r * Math.cos(a); y = cy - r * Math.sin(a) }
    /* where this point sits across the other ribbon, which is the mirror image of this one */
    const vx = x - cx, vy = -y - cy
    const across = vy >= 0 ? x - x0 : Math.atan2(-vy, -vx) < turn ? R - Math.hypot(vx, vy) : R + vx * cos + vy * sin
    const near = smooth((1.25 - Math.abs(across)) * 2.4)
    const z = up ? 0 : beat(across / rise) * (net(i) === 1 ? 1 : -1)
    return [x, up ? -y : y, z * near * 0.09, up ? 1.7 : 1.05]
  })
})()

const far = shape((i, u) => {
  const k = woven(i)
  return [lerp(-18, 18, u), k * 0.16 + Math.sin(u * 5.2) * 1.1, Math.sin(u * 3.1 + 0.6) * 2 - 2 + Math.sin(u * 5 + k * 0.1) * 0.5]
})

const apart = shape((i, u) => {
  const k = net(i), x = lerp(-18, 18, u)
  return [x, (1 - k) * 1.75 + lane(i) * 0.13 + Math.sin(u * 5 + k * 1.6) * 0.42, (k - 1) * 0.6]
})

/* Narrow strips laid side by side until they read as one wide cloth. */
const cloth = shape((i, u) => {
  const k = woven(i), x = lerp(-12, 12, u)
  return [x, k * 0.245 + Math.sin(x * 0.5) * 0.35, Math.sin(x * 0.62 + k * 0.1) * 0.9 + Math.cos(k * 0.3 + x * 0.22) * 0.5]
})
const strips = shape((i, u) => {
  const k = woven(i), x = lerp(-15, 15, u)
  return [x, k * 0.62 + Math.sin(x * 0.4 + k) * 0.2, Math.sin(k * 2.3) * 2.2 + Math.sin(x * 0.5 + k) * 0.5]
})

export function buildShapes(tall) {
  const list = { feed: feed(tall), solo: solo(tall), plug, tunnel, live, drift, city, mark, far, apart, cloth, strips }
  const names = Object.keys(list), data = new Float32Array(names.length * N * M * 4)
  names.forEach((n, i) => data.set(list[n], i * N * M * 4))
  return { data, rows: names.length * N, index: Object.fromEntries(names.map((n, i) => [n, i])) }
}
