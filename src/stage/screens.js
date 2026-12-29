import { CanvasTexture, LinearFilter, SRGBColorSpace, Texture } from 'three'
import studio from '../screens/studio.webp'
import monitor from '../screens/monitor.webp'
import dash from '../screens/phone.webp'

const FACE = '"Anybody Variable", sans-serif'
const TAU = Math.PI * 2
const NAVY = '#101e37', SKY = '#80c1ff', MINT = '#82ebcd', PAPER = '#f2f6fc', BLUE = '#134cc7'

/* The real product screens. */
export const SHOTS = { studio: [studio, 1600 / 1114], monitor: [monitor, 1400 / 1162], phone: [dash, 780 / 1360] }
export function shot(name) {
  const t = new Texture(), img = new Image()
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  const ready = new Promise((r) => { img.onload = () => { t.image = img; t.needsUpdate = true; r() }; img.onerror = r })
  img.src = SHOTS[name][0]
  return { t, ready }
}

/* The broadcast: a couple dancing at their party. With no signal it freezes. */
export function broadcast() {
  const W = 1024, H = 576, k = innerWidth > 860 && devicePixelRatio > 1.4 ? 1 : 0.75
  const c = document.createElement('canvas'), tiny = document.createElement('canvas')
  c.width = W * k; c.height = H * k; tiny.width = 72; tiny.height = 40
  const x = c.getContext('2d'), y = tiny.getContext('2d')
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = false; t.minFilter = LinearFilter
  const box = (a, b, w, h, r, color) => { x.fillStyle = color; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill() }
  const dot = (a, b, r, color) => { x.fillStyle = color; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill() }
  const path = (color, d) => { x.fillStyle = color; x.fill(new Path2D(d)) }
  const arm = (x0, y0, x1, y1, x2, y2, w, color) => { x.strokeStyle = color; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(x1, y1, x2, y2); x.stroke() }

  const scene = (s) => {
    const g = x.createLinearGradient(0, 0, 0, H)
    g.addColorStop(0, '#0d1a33'); g.addColorStop(0.62, '#1b57c9'); g.addColorStop(1, '#0f3a94')
    x.fillStyle = g; x.fillRect(0, 0, W, H)
    for (let i = 0; i < 5; i++) {
      const a = 112 + i * 200, sway = Math.sin(s * 0.7 + i * 1.4) * 130
      const b = x.createLinearGradient(0, 0, 0, 470)
      b.addColorStop(0, i % 2 ? '#82ebcdaa' : '#a9d6ffaa'); b.addColorStop(1, '#80c1ff00')
      x.fillStyle = b; x.beginPath(); x.moveTo(a - 8, 0); x.lineTo(a + 8, 0); x.lineTo(a + 95 + sway, 470); x.lineTo(a - 95 + sway, 470); x.fill()
    }
    x.strokeStyle = '#f2f6fc'; x.lineWidth = 7; x.beginPath(); x.arc(512, 330, 236, Math.PI, 0); x.stroke()
    for (let i = 0; i <= 18; i++) { const a = Math.PI + (i / 18) * Math.PI; dot(512 + Math.cos(a) * 236, 330 + Math.sin(a) * 236, 9 + 2.5 * Math.sin(s * 4 + i), i % 2 ? MINT : PAPER) }
    x.fillStyle = '#0c2f7c'; x.beginPath(); x.ellipse(512, 484, 470, 62, 0, 0, TAU); x.fill()
    x.fillStyle = '#2f73e6'; x.beginPath(); x.ellipse(512, 476, 340, 38, 0, 0, TAU); x.fill()

    const beat = Math.sin(s * 3.2), hop = Math.abs(Math.cos(s * 3.2)) * 9
    x.save(); x.translate(426 + beat * 8, 474 - hop); x.rotate(beat * 0.045)
    box(-34, -30, 26, 36, 8, PAPER); box(8, -30, 26, 36, 8, PAPER)
    path('#f2f6fc', 'M-46 -196 Q0 -222 46 -196 L88 -62 Q44 -30 0 -30 Q-44 -30 -88 -62Z')
    path('#c7d6ed', 'M-14 -206 Q0 -212 14 -206 L26 -36 Q0 -28 -26 -36Z')
    path(SKY, 'M-15 -204 L0 -150 L15 -204 L9 -207 L0 -170 L-9 -207Z')
    arm(-46, -178, -104, -170 - beat * 14, -112, -232 - beat * 22, 30, PAPER); dot(-112, -240 - beat * 22, 13, '#6b3f2a')
    dot(0, -238, 33, '#6b3f2a')
    path(BLUE, 'M-35 -246 Q-34 -290 6 -290 Q44 -288 35 -246 Q0 -258 -35 -246Z')
    x.restore()

    x.save(); x.translate(598 - beat * 8, 474 - (9 - hop)); x.rotate(-beat * 0.045)
    path(MINT, 'M-34 -168 Q0 -186 34 -168 L42 -112 Q96 -44 74 0 Q0 22 -74 0 Q-96 -44 -42 -112Z')
    path('#5cc9aa', 'M-42 -112 Q0 -96 42 -112 L45 -103 Q0 -84 -45 -103Z')
    arm(32, -152, 88, -146 + beat * 12, 100, -204 + beat * 22, 20, '#7a4a30'); arm(-32, -152, -76, -140, -92, -176 - beat * 12, 20, '#7a4a30')
    box(-9, -190, 18, 26, 6, '#7a4a30'); dot(0, -212, 30, '#7a4a30')
    path(PAPER, 'M-34 -222 Q-76 -262 -34 -290 Q0 -318 42 -290 Q82 -258 33 -222 Q0 -246 -34 -222Z')
    path('#c7d6ed', 'M-26 -230 Q-34 -274 22 -296 Q2 -262 26 -230 Q0 -246 -26 -230Z')
    x.restore()

    for (let i = 0; i < 26; i++) {
      const f = (s * (0.16 + (i % 5) * 0.03) + i * 0.377) % 1, a = 250 + ((i * 173) % 540) + Math.sin(s * 2 + i) * 26
      x.save(); x.translate(a, 60 + f * 430); x.rotate(Math.sin(s * 3 + i * 2) * 0.9); x.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(s * 4 + i)))
      box(-13, -7, 26, 14, 2, i % 3 ? MINT : PAPER); x.restore()
    }
    for (let i = 0; i < 9; i++) {
      const a = 30 + i * 121, up = Math.sin(s * 3.2 + i * 1.9) * 12, tall = 500 + (i % 3) * 16
      if (i % 2) { arm(a + 34, tall + 60, a + 62, tall + 10, a + 54, tall - 58 + up, 21, '#081226'); if (i % 4 === 1) { box(a + 36, tall - 104 + up, 36, 58, 6, '#081226'); box(a + 40, tall - 99 + up, 28, 47, 3, SKY) } else dot(a + 54, tall - 64 + up, 13, '#081226') }
      dot(a, tall + 8 + up * 0.3, 36, '#081226'); box(a - 56, tall + 40 + up * 0.3, 112, 80, 36, '#081226')
    }
  }

  let kept = 0
  const draw = (now, air = 1) => {
    const on = air > 0.5
    if (on) kept = now
    x.setTransform(k, 0, 0, k, 0, 0)
    scene(kept)
    if (!on) {
      y.drawImage(c, 0, 0, 72, 40)
      x.imageSmoothingEnabled = false; x.globalAlpha = 0.72; x.drawImage(tiny, 0, 0, W, H); x.globalAlpha = 1; x.imageSmoothingEnabled = true
      x.fillStyle = '#16233bb8'; x.fillRect(0, 0, W, H)
      x.lineWidth = 14; x.lineCap = 'round'
      x.strokeStyle = '#f2f6fc33'; x.beginPath(); x.arc(512, 262, 56, 0, TAU); x.stroke()
      x.strokeStyle = PAPER; x.beginPath(); x.arc(512, 262, 56, now * 4, now * 4 + 1.5); x.stroke()
      x.fillStyle = PAPER; x.textAlign = 'center'; x.font = `650 40px ${FACE}`; x.fillText('Waiting for signal', 512, 386)
    }
    box(36, 34, on ? 136 : 212, 58, 14, on ? MINT : '#60748e')
    dot(64, 63, 9 + (on ? Math.sin(now * 5) * 2 : 0), on ? NAVY : PAPER)
    x.fillStyle = on ? NAVY : PAPER; x.textAlign = 'left'; x.font = `720 34px ${FACE}`; x.fillText(on ? 'LIVE' : 'OFFLINE', 84, 75)
    t.needsUpdate = true
  }
  return { t, draw }
}
