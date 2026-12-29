import { SHEET, WHO } from './people.js'

/* The live screen over the picture. It wears the look of the platform the visitor picks. */
const SKIN = { tiktok: ['12.4K likes', 'Follow'], instagram: ['praisenight', 'Follow'], youtube: ['8.2K subscribers', 'Subscribe'], facebook: ['Live now', 'Follow'] }
const NAMES = Object.keys(SKIN)
const SAY = [['Ada', 'Watching from Jos'], ['Tunde', 'The sound is so clear'], ['Mum', 'I can see you!'], ['Chidi', 'Sing it again'], ['Zainab', 'Hello from Kano'], ['Kemi', 'What a voice'], ['Uncle Femi', 'We are all watching at home'], ['Blessing', 'Best seat is my sofa']]
const LOST = [['Tunde', 'It froze'], ['Ada', 'Is it just me?'], ['Mum', 'Hello? I can\'t see you']]
const HOME = [['Ada', 'We\'re back'], ['Mum', 'There you are!']]
const $ = (s) => document.querySelector(s)
const cast = $('#cast'), list = $('.cast-chat'), sky = $('.cast-hearts'), stat = $('.cast-stat strong'), eyes = $('.cast-stat b')
let calm = false, picked = false, on = 0, turn = 0, next = 0, beat = 0, n = 0, fan = false, up = true, queue = [], crowd = 1248, w = 0, h = 0, seen = false

function wear(name) {
  on = NAMES.indexOf(name)
  document.documentElement.dataset.on = name
  $('.cast-who small').textContent = SKIN[name][0]; label()
  document.querySelectorAll('button[data-on]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.on === name))
}
function label() {
  const b = $('#follow'), word = SKIN[NAMES[on]][1]
  b.textContent = fan ? (word === 'Subscribe' ? 'Subscribed' : 'Following') : word
  b.setAttribute('aria-pressed', fan)
}
function say([who, text]) {
  const li = document.createElement('li'), i = document.createElement('i'), p = document.createElement('p'), b = document.createElement('b')
  i.style.background = `url(${SHEET}) ${(WHO.indexOf(who) / (WHO.length - 1)) * 100}% 0 / auto 100%`; b.textContent = who; p.append(b, ' ', text); li.append(i, p)
  list.append(li)
  while (list.children.length > 4) list.firstChild.remove()
}
function heart() {
  if (calm || sky.children.length > 14) return
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), use = document.createElementNS(s.namespaceURI, 'use')
  use.setAttribute('href', '#i-heart'); s.append(use)
  s.style.setProperty('--x', `${Math.round(Math.random() * 56 - 34)}px`); s.style.setProperty('--z', (0.7 + Math.random() * 0.7).toFixed(2))
  s.addEventListener('animationend', () => s.remove())
  sky.append(s)
}
export function castStart(still) {
  calm = still
  wear(document.documentElement.dataset.on || NAMES[0])
  if (!list.children.length) SAY.slice(0, 3).forEach(say)
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-on]')
  if (b) { picked = true; wear(b.dataset.on) }
  if (e.target.closest('#follow')) { fan = !fan; label() }
  if (e.target.closest('#heart')) for (let i = 0; i < 5; i++) setTimeout(heart, i * 90)
})

/* Returns true while the live screen is wide enough to carry the platform buttons itself. */
export function castFrame(stage, vw, vh, now) {
  const at = stage?.picAt, s = stage?.now, show = !!at && s.ui > 0.02
  if (show !== seen) { seen = show; cast.classList.toggle('on', show) }
  if (!show) return false
  const [a, b, c] = at, wide = Math.hypot(b[0] - a[0], b[1] - a[1]), high = Math.hypot(c[0] - a[0], c[1] - a[1])
  if (Math.abs(wide - w) > 0.7) { w = wide; h = high; cast.style.width = `${w.toFixed(1)}px`; cast.style.height = `${h.toFixed(1)}px` }
  cast.style.transform = `matrix(${[(b[0] - a[0]) / w, (b[1] - a[1]) / w, (c[0] - a[0]) / h, (c[1] - a[1]) / h, a[0], a[1]].map((v) => v.toFixed(4)).join()})`
  cast.style.opacity = s.ui.toFixed(3)
  const full = s.fill > 0.5, left = Math.max(0, -a[0]), right = Math.max(0, b[0] - vw)
  const pad = [Math.max(0, -a[1], full && !stage.tall ? 72 - a[1] : 0), right, Math.max(0, c[1] - vh), left].map((v) => `${Math.round(v)}px`).join(' ')
  if (cast.pad !== pad) cast.style.padding = cast.pad = pad
  const small = w - left - right < 560
  cast.classList.toggle('small', small); cast.classList.toggle('low', h < 430); cast.classList.toggle('full', full)
  if (up !== !!stage.air) {
    up = !!stage.air; next = 0; queue = up ? [...HOME] : [...LOST]; list.replaceChildren()
    cast.classList.toggle('down', !up); stat.textContent = up ? 'LIVE' : 'Offline'
  }
  if (calm) return !small
  if (now > next) {
    next = now + (queue.length ? 900 : 2100)
    if (queue.length) say(queue.shift()); else if (up) say(SAY[(n++ + 3) % SAY.length])
    crowd = up ? Math.min(1290, crowd + Math.round(Math.random() * 9 - 2)) : Math.max(312, crowd - 97)
    eyes.textContent = crowd.toLocaleString('en-US')
  }
  if (up && now > beat) { beat = now + 380 + Math.random() * 700; heart() }
  if (!turn) turn = now + 7000
  if (!picked && now > turn) { turn = now + 7000; wear(NAMES[(on + 1) % 4]) }
  return !small
}
