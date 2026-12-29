import { CanvasTexture, LinearFilter, SRGBColorSpace, Texture, VideoTexture } from 'three'
import studio from '../screens/studio.webp'
import monitor from '../screens/monitor.webp'
import dash from '../screens/phone.webp'
import poster from '../live/live.webp'
import big from '../live/live.mp4'
import small from '../live/live-small.mp4'
import webm from '../live/live.webm'

const FACE = '"Anybody Variable", sans-serif'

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

/* The live footage. It stays a still picture with reduced motion, data saver, or when the browser won't play it. */
export function footage(still, onframe) {
  const t = new Texture(), img = new Image()
  t.generateMipmaps = false; t.minFilter = LinearFilter
  const ready = new Promise((r) => { img.onload = () => { t.image = img; t.needsUpdate = true; onframe(t, img); r() }; img.onerror = r })
  img.src = poster
  const c = document.createElement('canvas'), x = c.getContext('2d')
  c.width = 16; c.height = 9
  let lit = false
  const glow = new CanvasTexture(c)
  glow.generateMipmaps = false; glow.minFilter = LinearFilter
  let v = null, seen = -1
  if (!still && !navigator.connection?.saveData) {
    v = document.createElement('video')
    v.muted = v.loop = v.playsInline = true
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '')
    v.preload = 'auto'
    v.src = v.canPlayType('video/mp4; codecs="avc1.64001f"') ? (innerWidth < 760 ? small : big) : webm
    const film = new VideoTexture(v)
    film.generateMipmaps = false; film.minFilter = LinearFilter
    v.addEventListener('playing', () => onframe(film, v), { once: true })
  }
  return {
    t, ready, glow,
    run(on) { if (v && on === v.paused) on ? v.play().catch(() => {}) : v.pause() },
    shine(now) {
      if (now - seen < 0.1) return
      seen = now
      const from = v && v.readyState > 1 && v.currentTime > 0 ? v : img
      if (from === img && !img.naturalWidth) return
      x.globalAlpha = lit ? 0.3 : 1; lit = true; x.drawImage(from, 0, 0, 16, 9); glow.needsUpdate = true
    },
  }
}

/* Small signs drawn once: the LIVE badge, the OFFLINE badge and the waiting line. */
export function sign(text, w, h, ink, ground, dot) {
  const c = document.createElement('canvas'), k = 128 / h
  c.width = Math.round(w * k); c.height = 128
  const x = c.getContext('2d')
  if (ground) { x.fillStyle = ground; x.beginPath(); x.roundRect(0, 0, c.width, 128, 34); x.fill() }
  x.fillStyle = ink
  if (dot) { x.beginPath(); x.arc(52, 64, 15, 0, 7); x.fill() }
  x.font = `720 ${ground ? 74 : 78}px ${FACE}`; x.textBaseline = 'middle'
  x.textAlign = dot ? 'left' : 'center'
  x.fillText(text, dot ? 86 : c.width / 2, 69)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace; t.anisotropy = 4
  return t
}
