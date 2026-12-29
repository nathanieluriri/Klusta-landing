import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three'
import woven from '../../brand/k-small.svg?raw'

const INDIGO = '#1f16b8', DEEP = '#0d0847', PINK = '#ffb3e6', TANGERINE = '#ff5b1f', CHALK = '#f6f1ff'
const FACE = '"Anybody Variable", sans-serif'
const TAU = Math.PI * 2

function canvas(w, h) {
  const k = innerWidth > 860 && devicePixelRatio > 1.4 ? 0.95 : 0.66
  const c = document.createElement('canvas')
  c.width = Math.round(w * k); c.height = Math.round(h * k)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 4
  t.generateMipmaps = false
  t.minFilter = LinearFilter
  const x = c.getContext('2d')
  return { c, x, t, frame: (z = 1, dx = 0, dy = 0) => x.setTransform(k * z, 0, 0, k * z, k * dx, k * dy) }
}
const text = (x, s, px, py, size, color, weight = 600, align = 'left') => {
  x.font = `${weight} ${size}px ${FACE}`
  x.fillStyle = color
  x.textAlign = align
  x.fillText(s, px, py)
}
const box = (x, a, b, w, h, r, color) => { x.fillStyle = color; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill() }
const ribbons = [...woven.matchAll(/class="(k-\w+)" d="([^"]+)"/g)].map(([, c, d]) => [c === 'k-one', new Path2D(d)])
const K_WIDE = +woven.match(/viewBox="0 0 ([\d.]+)/)[1] / 100
/* The woven K, its foot at px, py. */
const letter = (x, px, py, h, one, two) => {
  x.save(); x.translate(px, py - h); x.scale(h / 100, h / 100)
  for (const [first, p] of ribbons) { x.fillStyle = first ? one : two; x.fill(p) }
  x.restore()
}
const name = (x, rest, px, py, size, ink, one, two) => {
  letter(x, px, py, size * 0.785, one, two)
  text(x, 'lusta ' + rest, px + size * (0.785 * K_WIDE + 0.02), py, size, ink, 680)
}
const wobble = (t, k) => 0.5 + 0.5 * Math.sin(t * (1.1 + (k % 5) * 0.23) + k * 1.7) * Math.cos(t * 0.6 + k)

function status(x, ink) {
  text(x, '9:41', 60, 74, 32, ink, 650)
  box(x, 640, 50, 64, 28, 8, ink)
  x.globalAlpha = 0.5; box(x, 708, 58, 6, 12, 3, ink); x.globalAlpha = 1
}

/* Klusta Monitor: how the box is doing. */
export function monitor() {
  const s = canvas(780, 1690), { x } = s
  s.draw = (t) => {
    s.frame()
    x.fillStyle = INDIGO; x.fillRect(0, 0, 780, 1690)
    status(x, CHALK)
    name(x, 'Monitor', 56, 190, 54, CHALK, TANGERINE, PINK)
    x.beginPath(); x.arc(70, 238, 10, 0, TAU); x.fillStyle = PINK; x.fill()
    text(x, 'Your Klusta is on', 96, 250, 32, '#c9beff', 450)
    const total = 19.4 + wobble(t, 3) * 0.9
    text(x, total.toFixed(1), 48, 540, 250, CHALK, 700)
    text(x, 'Mbps right now, both networks', 56, 606, 34, '#c9beff', 450)
    for (let i = 0; i < 20; i++) {
      const five = i % 4 === 2, h = 150 + wobble(t * 1.6, i) * 170
      box(x, 56 + i * 34, 1010 - h, 20, h, 10, five ? TANGERINE : PINK)
    }
    const row = (y, name, val, color, k) => {
      box(x, 40, y, 700, 168, 44, '#2f25d6')
      box(x, 76, y + 44, 14, 80, 7, color)
      text(x, name, 122, y + 78, 38, CHALK, 600)
      text(x, 'Working', 122, y + 122, 30, '#c9beff', 450)
      text(x, (val + (wobble(t, k) - 0.5) * 0.5).toFixed(1), 700, y + 104, 64, color, 700, 'right')
    }
    row(1080, 'Network one', 5, TANGERINE, 5)
    row(1270, 'Network two', 15, PINK, 8)
    box(x, 40, 1460, 340, 150, 44, '#2f25d6'); text(x, '4', 76, 1560, 70, CHALK, 700); text(x, 'devices on', 136, 1552, 30, '#c9beff', 450)
    box(x, 400, 1460, 340, 150, 44, CHALK); text(x, 'Restart', 570, 1550, 36, INDIGO, 650, 'center')
    s.t.needsUpdate = true
  }
  return s
}

/* Klusta Combine: pick networks and join them. */
export function combine() {
  const s = canvas(780, 1690), { x } = s
  s.draw = (t, on = 1) => {
    s.frame()
    x.fillStyle = PINK; x.fillRect(0, 0, 780, 1690)
    status(x, INDIGO)
    name(x, 'Combine', 56, 190, 54, INDIGO, '#f0440c', INDIGO)
    text(x, 'Choose what to join', 56, 250, 32, '#5a3fae', 450)
    const card = (y, name, v, color, ink) => {
      box(x, 40, y, 700, 230, 56, color)
      text(x, name, 84, y + 80, 40, ink, 600)
      text(x, v, 84, y + 184, 96, ink, 700)
      text(x, 'Mbps', 84 + (v.length > 1 ? 150 : 92), y + 184, 36, ink, 500)
      box(x, 566, y + 76, 130, 78, 39, ink)
      x.beginPath(); x.arc(566 + 39 + 52 * on, y + 115, 29, 0, TAU); x.fillStyle = color; x.fill()
    }
    card(300, 'Network one', '5', TANGERINE, '#fff')
    card(552, 'Network two', '15', INDIGO, '#fff')
    x.lineCap = 'round'
    for (let i = 0; i < 20; i++) {
      const five = i % 4 === 2, a = five ? 150 + (i / 4) * 30 : 250 + i * 19, b = 295 + i * 10
      x.strokeStyle = five ? TANGERINE : INDIGO; x.lineWidth = 6
      x.globalAlpha = 0.35 + 0.65 * on
      x.beginPath(); x.moveTo(a, 782); x.bezierCurveTo(a, 960, b, 900, b, 1090); x.stroke()
      const q = (t * 0.5 + i * 0.137) % 1, u = 1 - q
      const px = u * u * u * a + 3 * u * u * q * a + 3 * u * q * q * b + q * q * q * b
      const py = u * u * u * 782 + 3 * u * u * q * 960 + 3 * u * q * q * 900 + q * q * q * 1090
      x.fillStyle = CHALK; x.beginPath(); x.arc(px, py, 6, 0, TAU); x.fill()
    }
    x.globalAlpha = 1
    box(x, 40, 1090, 700, 300, 64, CHALK)
    text(x, 'Joined', 84, 1170, 40, '#5a3fae', 500)
    text(x, 'About ' + Math.round(5 + 15 * on), 84, 1322, 122, INDIGO, 700)
    text(x, 'Mbps', 694, 1170, 40, INDIGO, 500, 'right')
    box(x, 40, 1440, 700, 150, 75, INDIGO)
    text(x, 'Networks combined', 390, 1530, 42, CHALK, 650, 'center')
    s.t.needsUpdate = true
  }
  return s
}

/* A small film made of flat shapes: a bus going home at sunset. */
export function film(upright) {
  const s = canvas(upright ? 390 : 1024, upright ? 845 : 576), { x } = s
  const palm = (px, py, k, sway) => {
    x.strokeStyle = x.fillStyle = '#2a0f4f'; x.lineWidth = 9 * k; x.lineCap = 'round'
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 14 * k, py - 90 * k, px + 6 * k + sway, py - 170 * k); x.stroke()
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * (0.02 + i * 0.16), cx = px + 6 * k + sway, cy = py - 170 * k
      x.lineWidth = 7 * k; x.beginPath(); x.moveTo(cx, cy)
      x.quadraticCurveTo(cx + Math.cos(a) * 52 * k, cy + Math.sin(a) * 52 * k - 12 * k, cx + Math.cos(a) * 84 * k + sway, cy + Math.sin(a) * 58 * k + 30 * k); x.stroke()
    }
  }
  s.draw = (t) => {
    s.frame()
    if (upright) {
      x.fillStyle = DEEP; x.fillRect(0, 0, 390, 845)
      x.fillStyle = '#5b2bd0'; x.fillRect(0, 0, 390, 220)
      s.frame(0.86, -250, 170)
    }
    const g = x.createLinearGradient(0, 0, 0, 470)
    g.addColorStop(0, '#5b2bd0'); g.addColorStop(0.5, '#ff6fae'); g.addColorStop(1, '#ffb13d')
    x.fillStyle = g; x.fillRect(0, 0, 1024, 576)
    x.fillStyle = '#fff0c2'; x.beginPath(); x.arc(640, 318, 96, 0, TAU); x.fill()
    const hill = (y, amp, f, sp, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, 576); for (let i = 0; i <= 64; i++) { const u = i * 16 + t * sp; x.lineTo(i * 16, y + Math.sin(u * f) * amp + Math.sin(u * f * 2.3 + 1) * amp * 0.5) } x.lineTo(1024, 576); x.fill() }
    hill(330, 26, 0.006, 8, '#c94b9b'); hill(376, 22, 0.009, 20, '#8a2f97'); hill(420, 12, 0.012, 42, '#511d78')
    for (let i = 0; i < 6; i++) palm(((i * 263 + 90 - t * 74) % 1400 + 1400) % 1400 - 160, 456, 0.8 + (i % 3) * 0.2, Math.sin(t * 1.4 + i) * 5)
    x.fillStyle = '#22093f'; x.fillRect(0, 452, 1024, 124)
    x.fillStyle = '#6d3a8f'; for (let i = 0; i < 9; i++) x.fillRect(((i * 150 - t * 240) % 1350 + 1350) % 1350 - 150, 512, 70, 7)
    const bx = 350 + Math.sin(t * 0.5) * 30, by = 372 + Math.sin(t * 9) * 1.6
    box(x, bx, by, 300, 112, 24, '#ffd9c9'); box(x, bx, by + 58, 300, 54, 14, TANGERINE)
    for (let i = 0; i < 4; i++) box(x, bx + 20 + i * 60, by + 16, 48, 36, 8, '#3a1470')
    box(x, bx + 260, by + 16, 30, 40, 8, '#3a1470')
    for (const w of [62, 238]) { x.fillStyle = '#160529'; x.beginPath(); x.arc(bx + w, by + 112, 27, 0, TAU); x.fill(); x.fillStyle = '#ffd9c9'; x.beginPath(); x.arc(bx + w, by + 112, 11, 0, TAU); x.fill() }
    x.globalAlpha = 0.3; x.fillStyle = '#fff3c9'; x.beginPath(); x.moveTo(bx + 298, by + 74); x.lineTo(bx + 560, by + 40); x.lineTo(bx + 560, by + 132); x.fill(); x.globalAlpha = 1
    if (!upright) { x.globalAlpha = 0.82; letter(x, 952, 74, 42, CHALK, CHALK); x.globalAlpha = 1 }
    if (upright) {
      s.frame()
      x.fillStyle = DEEP; x.fillRect(0, 655, 390, 190)
      text(x, 'Playing on this phone', 28, 712, 23, CHALK, 600)
      box(x, 28, 738, 334, 8, 4, '#4a43b8'); box(x, 28, 738, 120 + ((t * 6) % 200), 8, 4, TANGERINE)
      box(x, 178, 772, 12, 38, 4, CHALK); box(x, 202, 772, 12, 38, 4, CHALK)
    }
    s.t.needsUpdate = true
  }
  return s
}
