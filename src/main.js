import '@fontsource-variable/anybody/standard.css'
import '@fontsource-variable/archivo/wght.css'
import './style.css'
import home from './pages/home.js'
import how from './pages/how.js'
import setups from './pages/setup.js'
import plans from './pages/plans.js'
import story from './pages/story.js'
import get from './pages/get.js'
import lost from './pages/lost.js'
import { planner } from './planner.js'
import fine from '../brand/k.svg?raw'
import bold from '../brand/k-small.svg?raw'
import { castFrame, castStart } from './cast.js'

const scores = { home, how, setup: setups, plans, story, get, lost }
const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)]
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

let main, beats = [], swaps = [], switches = [], groups = [], loads = [], stage = null, compile = null, vw = 0, vh = 0, pointer = null, press = false, dirty = true

function words(el) {
  let i = 0
  const walk = (n) => {
    for (const c of [...n.childNodes]) {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment()
        for (const part of c.textContent.split(/(\s+)/)) {
          if (!part) continue
          if (/^\s+$/.test(part)) { f.append(' '); continue }
          const s = document.createElement('span')
          s.className = 'w'; s.style.setProperty('--i', i++)
          if (part.startsWith('Klusta') && !el.closest('.plain-k')) { el.setAttribute('aria-label', el.textContent); s.innerHTML = '<span class="k-letter">K</span>' + (innerWidth < 860 ? bold : fine).trim(); s.append(part.slice(1)) } else s.textContent = part
          f.append(s)
        }
        c.replaceWith(f)
      } else { if (c.classList.contains('tall-only')) i = 0; walk(c) }
    }
  }
  walk(el)
}

function setup() {
  main = $('#main')
  $$('[data-words]', main).forEach(words)
  beats = $$('.beat, .sheet', main).map((el) => ({ el, name: el.dataset.beat, ink: el.dataset.ink, room: el.dataset.room || '', copy: el.classList.contains('beat'), late: +el.dataset.late || 0, e: -1, x: -1 }))
  beats[beats.length - 1].last = true
  swaps = $$('.swap', main).map((el) => ({ el, of: el.closest('.beat'), at: el.dataset.show.split(' ').map(Number), v: -1 }))
  loads = $$('.load', main)
  switches = $$('[data-net]', main)
  groups = $$('.plugs', main).map((el) => ({ el, of: el.closest('.beat'), plugs: $$('[data-net]', el) }))
  if (root.classList.contains('flat')) flatten()
  share()
  castStart(calm.matches)
  if ($('#planner')) planner($('#planner'))
  measure()
}

/* p is 0.5 when the middle of a section is in the middle of the screen. */
const place = ([name, p]) => {
  const b = beats.find((q) => q.name === name)
  return b ? b.top + p * b.h - vh / 2 : 0
}

function measure() {
  for (const b of beats) {
    const r = b.el.getBoundingClientRect()
    b.top = r.top + scrollY; b.h = r.height
    if (groups.some((g) => g.of === b.el)) {
      const hold = $('.hold', b.el)
      b.floor = hold.offsetHeight - parseFloat(getComputedStyle(hold).paddingBottom) - $('.copy', hold).offsetHeight - 20
    }
  }
  dirty = true
}

function score(instant) {
  if (!stage) return
  const s = scores[main.dataset.page]
  const keys = compile(stage.tall ? s.tall : s.wide)
  let floor = 640
  for (const k of keys) { k.y = place(k.at); k.floor = floor = beats.find((b) => b.name === k.at[0])?.floor || floor }
  if (groups[0]) { stage.plug = groups[0].plugs[0].offsetWidth || 164; stage.gut = clamp(vw * 0.044, 20, 76) }
  for (let i = 1; i < keys.length; i++) keys[i].y = Math.max(keys[i].y, keys[i - 1].y + 1)
  stage.setKeys(keys, scrollY, instant, beats.map(({ name, top, h }) => ({ name, top, h })))
}

function fit() {
  const w = root.clientWidth, h = innerHeight
  const jump = w !== vw || Math.abs(h - vh) > 140
  if (!jump) return
  vw = w; vh = h
  measure()
  if (stage) {
    stage.size(w, $('#stage').clientHeight || h, quality(), h)
    score(true)
  }
}

/* Visitors can pull a plug. The networks left in carry the same stream between them. */
const nets = [true, true, true], pull = [0, 0, 0], shown = [1000, 1000, 1000]
const tell = () => { if (stage) stage.user = nets.map((n, i) => (n ? pull[i] : 1 - pull[i])); dirty = true }
function share() {
  const on = nets.filter(Boolean).length
  for (const s of switches) {
    const up = nets[+s.dataset.net]
    s.setAttribute('aria-checked', up)
  }
  const say = $('#say')
  if (say) say.textContent = on === 3 ? 'Live at 3,000 kbps. Three networks are sharing the work.' : on ? `Still live at 3,000 kbps. ${on === 2 ? 'Two networks' : 'One network'} took over the rest.` : 'Offline. Plug one back in.'
  for (const l of loads) {
    $('b', l).textContent = on ? '3,000 kbps' : '0 kbps'
    $$('i', l).forEach((i, k) => { i.style.flexGrow = nets[k] ? 1 : 0; i.classList.toggle('off', !nets[k]) })
  }
  if (calm.matches || !stage) count(1)
  tell()
}
function count(speed) {
  const on = nets.filter(Boolean).length
  nets.forEach((n, i) => {
    const to = n ? 3000 / on : 0
    shown[i] = Math.abs(to - shown[i]) < 6 ? to : shown[i] + (to - shown[i]) * speed
  })
  for (const s of switches) {
    const i = +s.dataset.net, text = nets[i] ? `${(Math.round(shown[i] / 10) * 10).toLocaleString('en-US')} kbps` : 'Unplugged', r = $('.rate', s)
    if (r.textContent !== text) r.textContent = text
  }
}

/* Without 3D the plugs become plain buttons beside the words. */
function flatten() {
  for (const g of groups) { const a = $('.aside', g.of); if (g.of.classList.contains('cut')) a.prepend(g.el); else g.el.remove() }
  groups.forEach((g) => g.plugs.forEach((p) => p.removeAttribute('style')))
  groups = []
}

let step = 0
const quality = () => Math.max(0.75, Math.min(devicePixelRatio || 1, vw < 860 ? 2 : 1.75) - step * 0.35)
let slow = 0, seen = 0
function watch(ms) {
  if (++seen < 40 || ms > 200) return
  slow = slow * 0.95 + ms * 0.05
  if (slow > 23 && step < 4) { step++; seen = 0; slow = 0; stage.size(vw, $('#stage').clientHeight || vh, quality(), vh) }
}

/* The header leaves on the way down and comes back on the way up. */
let turn = 0, away = false
function paint(y) {
  let ink = 'light', mid = 'light', room = ''
  for (const b of beats) {
    const top = b.top - y
    if (top <= 44 && top + b.h > 44 ) { ink = b.ink; room = b.room }
    if (top <= vh / 2 && top + b.h > vh / 2) mid = b.ink
    if (!b.copy || calm.matches) continue
    const e = b === beats[0] ? 1 : clamp((vh * (0.62 - b.late) - top) / (vh * 0.62)), x = b.last ? 0 : clamp((vh * 0.97 - (top + b.h)) / (vh * 0.34))
    if (Math.abs(e - b.e) > 0.002) { b.e = e; b.el.style.setProperty('--e', e.toFixed(3)) }
    if (Math.abs(x - b.x) > 0.002) { b.x = x; b.el.style.setProperty('--x', x.toFixed(3)) }
  }
  const foot = $('.foot').getBoundingClientRect()
  if (foot.top <= 44) { ink = 'light'; room = '' }
  /* On phones the last picture leaves with its words, so nothing is read on top of it. */
  const lift = stage && stage.tall && !root.classList.contains('leaving') ? Math.round(clamp(vh - foot.top, 0, vh * 1.2)) : 0
  if (lift !== paint.lift) $('#stage').style.transform = (paint.lift = lift) ? `translate3d(0,${-lift}px,0)` : 'none'
  const word = $('.foot-word'), t = calm.matches ? 1 : clamp((vh - foot.top) / foot.height)
  if (Math.abs(t - (word.t || 0)) > 0.002) word.style.setProperty('--e', (word.t = t).toFixed(3))
  const top = $('#top')
  top.classList.toggle('dark', ink === 'dark')
  if (top.dataset.room !== room) top.dataset.room = room
  if (Math.abs(y - turn) > 24) {
    away = y > turn && y > vh * 0.5 && !root.classList.contains('open')
    turn = y
    top.classList.toggle('away', away)
  } else if (y < 40 && away) top.classList.toggle('away', (away = false))
  if (!calm.matches) for (const s of swaps) {
    const b = beats.find((q) => q.el === s.of), p = (y + vh / 2 - b.top) / b.h, [a, z] = s.at
    const v = clamp(Math.min((p - a) / 0.04, (z - p) / 0.04))
    if (Math.abs(v - s.v) > 0.004) {
      s.v = v
      s.el.style.opacity = v.toFixed(3)
      s.el.style.transform = `scale(${(0.86 + 0.14 * v + (p > (a + z) / 2 ? (1 - v) * 0.5 : 0)).toFixed(4)})`
    }
  }
  const here = castFrame(stage, vw, vh, performance.now())
  const tally = $('#tally'), now = stage && stage.now
  if (tally && now) {
    const up = stage.carry.map((c) => c > 0.5), sig = up.join()
    tally.classList.toggle('dark', mid === 'dark')
    tally.classList.toggle('off', here || now.cards.s > 0.3 || now.tags > 0.4 || foot.top < vh * 0.75 || y < vh * 0.35 || (stage.tall && !away))
    if (tally.sig !== sig) {
      tally.sig = sig
      tally.classList.toggle('down', !up.some(Boolean))
      $('b', tally).textContent = up.some(Boolean) ? 'Live on' : 'Off air'
    }
  }
  const at = stage && stage.tagAt, v = at ? clamp(now.tags * 1.6 - 0.6) : 0
  if (groups.length && !calm.matches) count(0.16)
  for (const g of groups) {
    const here = v > 0.02 && beats.some((b) => b.el === g.of && b.top - y <= vh / 2 && b.top + b.h - y > vh / 2)
    if (here && stage.tall) g.el.style.setProperty('--wide', `${Math.max(82, Math.min(106, at[1][0] - at[0][0] - 3)).toFixed(0)}px`)
    g.plugs.forEach((t, i) => {
      t.style.visibility = here ? 'visible' : 'hidden'
      if (!here) return
      const [px, py, out] = at[i]
      t.style.opacity = v.toFixed(3)
      t.style.setProperty('--out', out.toFixed(3))
      t.style.transform = stage.tall ? `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-100%) rotate(${(out * (i - 1 || 1) * 4).toFixed(2)}deg)` : `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-100%,-50%) rotate(${(out * -7).toFixed(2)}deg)`
    })
  }
}

/* With reduced motion each section shows one still picture. */
const rest = (y) => {
  const b = beats.find((q) => q.top <= y + vh / 2 && q.top + q.h > y + vh / 2) || beats[beats.length - 1]
  return place([b.name, { join: 0.75, drop: 0.8 }[b.name] || 0.5])
}

let last = 0
function loop(now) {
  requestAnimationFrame(loop)
  if (document.hidden) { last = now; return }
  const ms = now - last
  last = now
  const y = scrollY
  if (stage) {
    if (!calm.matches) { watch(ms); stage.frame(ms / 1000, y, pointer, press) }
    else if (dirty || y !== loop.y) stage.frame(0.016, rest(y), null, false)
  }
  if (dirty || y !== loop.y || !calm.matches) paint(y)
  loop.y = y
  dirty = false
}

/* The header's K weaves itself again. */
function weave() {
  const l = $('.logo')
  l.classList.remove('run')
  void l.offsetWidth
  l.classList.add('run')
}
$('.logo').addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') weave() })

/* Moving between pages keeps the lines alive: they fly from one page's shape to the next. */
let here = location.pathname
async function go(url, push) {
  try {
    const [res] = await Promise.all([fetch(url), (root.classList.add('leaving'), root.classList.remove('open'), new Promise((r) => setTimeout(r, calm.matches ? 0 : 260)))])
    if (!res.ok) throw 0
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html'), next = $('#main', doc)
    if (!next) throw 0
    here = new URL(url).pathname
    if (push) try { history.pushState({ y: 0 }, '', url) } catch { /* sandboxed page */ }
    document.title = doc.title
    main.replaceWith(document.importNode(next, true))
    $('#nav').replaceWith(document.importNode($('#nav', doc), true))
    $('#menu').setAttribute('aria-expanded', 'false')
    scrollTo(0, push ? 0 : (history.state && history.state.y) || 0)
    setup()
    score(false)
    setTimeout(warm, 1600)
    root.classList.remove('leaving')
    weave()
    $('#main').focus({ preventScroll: true })
  } catch { location.href = url }
}

addEventListener('click', (e) => {
  const w = e.target.closest('[data-net]')
  if (w) {
    touched = true
    if (grab.done) { grab.done = false; return }
    nets[+w.dataset.net] = !nets[+w.dataset.net]; share(); return
  }
  const m = e.target.closest('#menu')
  if (m) {
    const on = root.classList.toggle('open')
    m.setAttribute('aria-expanded', on)
    $('.menu-word').textContent = on ? 'Close' : 'Menu'
    return
  }
  const a = e.target.closest('a[href]')
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button || a.target || !stage) return
  const u = new URL(a.href)
  if (u.origin !== location.origin || !/(\.html|\/)$/.test(u.pathname) || u.hash) return
  e.preventDefault()
  if (u.pathname === here) { root.classList.remove('open'); $('#menu').setAttribute('aria-expanded', 'false'); $('.menu-word').textContent = 'Menu'; scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); return }
  try { history.replaceState({ y: scrollY }, '') } catch { /* sandboxed page */ }
  $('.menu-word').textContent = 'Menu'
  go(u.href, true)
})
addEventListener('popstate', () => { if (stage) go(location.href, false) })
addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('open')) $('#menu').click() })
addEventListener('resize', fit)

/* A mouse can also drag a plug out of the strip, or push it back in. */
let touched = false
const grab = { i: -1, x: 0, done: false }
addEventListener('pointerover', (e) => {
  if (e.pointerType !== 'mouse' || grab.i >= 0) return
  const w = e.target.closest?.('.plugs [data-net]')
  pull.forEach((_, i) => { pull[i] = w && +w.dataset.net === i ? 0.09 : 0 })
  tell()
})
addEventListener('pointerdown', (e) => {
  const w = e.target.closest?.('.plugs [data-net]')
  grab.done = false
  if (!w || e.pointerType !== 'mouse' || !stage || stage.tall) return
  grab.i = +w.dataset.net; grab.x = e.clientX; w.setPointerCapture(e.pointerId)
})
addEventListener('pointermove', (e) => {
  if (grab.i < 0) return
  const d = (e.clientX - grab.x) * (nets[grab.i] ? -1 : 1)
  pull[grab.i] = clamp(d / 110, 0, 0.95); tell()
}, { passive: true })
addEventListener('pointerup', () => {
  if (grab.i < 0) return
  const i = grab.i, far = pull[i] > 0.4
  grab.i = -1; grab.done = pull[i] > 0.12; pull[i] = 0
  if (far) { nets[i] = !nets[i]; share() } else tell()
})
addEventListener('pointercancel', () => { if (grab.i >= 0) { pull[grab.i] = 0; grab.i = -1; tell() } })
/* One small tug on the first plug shows that it moves. */
function hint() {
  if (calm.matches || scrollY > vh * 0.2 || !groups.length) return
  ;[0, 520].forEach((t) => { setTimeout(() => { if (!touched && !pull[0]) { pull[0] = 0.2; tell() } }, t); setTimeout(() => { if (!touched && grab.i < 0) { pull[0] = 0; tell() } }, t + 260) })
}
addEventListener('pointermove', (e) => { pointer = [(e.clientX / vw) * 2 - 1, 1 - (e.clientY / vh) * 2] }, { passive: true })
addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') press = true }, { passive: true })
for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { press = false }, { passive: true })
calm.addEventListener?.('change', () => location.reload())

/* Build the next props while nobody is waiting for them. */
function warm() {
  if (stage && stage.warm()) setTimeout(warm, 220)
}

async function start() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  if (history.state && history.state.y) scrollTo(0, history.state.y)
  vw = root.clientWidth; vh = innerHeight
  setup()
  requestAnimationFrame(loop)
  const fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load('700 20px "Anybody Variable"'), document.fonts.load('400 20px "Archivo Variable"')]), new Promise((r) => setTimeout(r, 2500))]).catch(() => {}) : null
  try {
    const m = await import('./stage/stage.js')
    await fonts
    const canvas = $('#stage'), s = new m.Stage(canvas)
    compile = m.compile
    s.still = calm.matches
    s.size(vw, canvas.clientHeight || vh, quality(), vh)
    stage = s
    s.onready = () => { dirty = true }
    share()
    measure()
    root.classList.add('ready')
    measure(); score(true); s.open()
    weave()
    setTimeout(hint, 3400)
    if ('ResizeObserver' in window) {
      let tall = main.offsetHeight
      new ResizeObserver(() => { if (Math.abs(main.offsetHeight - tall) > 2) { tall = main.offsetHeight; measure(); score(true) } }).observe(document.body)
    }
    setTimeout(warm, 1500)
  } catch (err) {
    root.classList.add('flat')
    flatten()
    console.warn('Showing the page without 3D.', err)
  }
}
addEventListener('pagehide', () => { try { history.replaceState({ y: scrollY }, '') } catch { /* sandboxed page */ } })
start()
