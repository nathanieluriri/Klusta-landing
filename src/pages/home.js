import { machine } from './machine.js'
import { BLUE, DAY, DROPPED, DUSK, HALL, MINT, NAVY } from './worlds.js'

const END = { p: [40, 0, 0], r: [0, -Math.PI / 2, 0] }

const ride = (k) => [
  { at: ['join', 0.17], shape: 'tunnel', spin: [0, 0, 0], cam: [-15, 0.05, 0], look: [0, 0, 0], fov: k ? 88 : 74, box: { s: 0 }, tv: { ...END, s: 0 }, halo: 0, flow: 1.1, freq: 7, r: 0.052, par: 0.12, fog: [7, 30], glow: '#2f74f0', glowAt: [0.5, 0.5, 0.26], swirl: 0.3, hush: 0.85, lit: [1, 0.1, 0.1] },
  { at: ['join', 0.3], cam: [-8, 0.03, 0], look: [6, 0, 0], roll: 0.3 + k * 0.2, lin: 1 },
  { at: ['join', 0.35], cam: [-5, 0.03, 0], look: [9, 0, 0], roll: 0.42 + k * 0.26, lit: [0.1, 1, 0.1], lin: 1 },
  { at: ['join', 0.46], cam: [0, 0.02, 0], look: [14, 0, 0], roll: 0.62 + k * 0.38, lin: 1 },
  { at: ['join', 0.51], cam: [3, 0, 0], look: [17, 0, 0], roll: 0.74 + k * 0.44, lit: [0.1, 0.1, 1], lin: 1 },
  { at: ['join', 0.61], cam: [8, 0, 0], look: [22, 0, 0], roll: 0.95 + k * 0.55, lin: 1 },
  { at: ['join', 0.66], cam: [11, 0, 0], look: [25, 0, 0], roll: 1.08 + k * 0.6, lit: [1, 1, 1], tv: { s: 0.5 }, lin: 1 },
  { at: ['join', 0.8], cam: [18, 0, 0], look: [32, 0, 0], roll: 1.4 + k * 0.8, tv: { s: 0.9 }, lin: 1, ui: 0 },
  { at: ['join', 0.96], cam: [22, 0, 0], look: [36, 0, 0], fill: 1, tags: 0, ui: 1 },
]
const back = (m, soon) => [
  { at: ['cut', 0.03], ...m, hold: 1, ...DAY, fill: 1, play: 1, hush: 0, roll: 0, fov: 35, par: 0.4, swirl: 0.8, shift: [0, 0], span: 0, halo: 0.34, lit: [1, 1, 1], cut: [0, 0, 0] },
  { at: ['cut', soon], fill: 0, tags: 1 },
  { at: ['cut', 0.82] },
]

const wide = [
  { at: ['hero', 0.5], ...machine.wide, ...HALL, tags: 1, play: 1, par: 0.4, halo: 0.75 },
  { at: ['hero', 0.6] },
  { at: ['hero', 0.8], tags: 0 },
  { at: ['solo', 0.12], fill: 1, ...NAVY },
  { at: ['solo', 0.5], shape: 'solo', hold: 0, play: 0, lit: [1, 0, 0], cam: [2.6, 0.7, 13], look: [3.6, 0, 0], shift: [0.4, 0.04], clear: [0.4, -0.2], fog: [16, 50], r: 0.05, tv: { p: [4.25, 0.1, 0], r: [0, -0.14, 0], s: 0.52 } },
  { at: ['solo', 0.93] },
  { at: ['drop', 0.08], ...DROPPED, cut: [1, 0, 0], sway: 1.6, halo: 0.4 },
  { at: ['drop', 0.4] },
  { at: ['drop', 0.68], fill: 0 },
  { at: ['drop', 0.9], cam: [4.2, 0.4, 12] },
  { at: ['klusta', 0.32], shape: 'plug', ui: 0, ...BLUE, lit: [1, 1, 1], cut: [0, 0, 0], sway: 1, cam: [-3.4, 3.6, 11], look: [0.1, 0, 0], shift: [0.34, -0.1], clear: [-0.2, -0.2], tv: { p: [9, 3, -9], s: 0 }, box: { p: [0, 0, 0], r: [0, 0, 0], s: 1 }, flow: 0.4, freq: 5, fog: [12, 36], r: 0.046 },
  { at: ['klusta', 0.78], cam: [1.4, 2, 8.4], shift: [0.38, -0.1], spin: [0, 0.28, 0] },
  { at: ['join', 0.08], cam: [-9.5, 0.6, 1.6], look: [2, 0, 0], shift: [0, 0], spin: [0, 0, 0], fov: 50, ...NAVY },
  ...ride(0),
  ...back(machine.wide, 0.25),
  { at: ['live', 0.24], shape: 'out', ...MINT, hold: 0, tags: 0, ui: 0, play: 0, lit: [0, 1, 1], tv: { p: [9, 0, -8], s: 0 }, cards: { p: [0, 0, 0], r: [0, 0, 0], s: 1 }, cam: [-3.4, 0.6, 18], look: [0, -0.35, 0], span: 14, r: 0.034, flow: 0.3, freq: 7, pulse: 0.7, shift: [0, 0.27], spin: [0, 0, 0], swirl: 1, sway: 0.4 },
  { at: ['live', 0.8], lit: [1, 1, 1], cam: [3.2, 0.9, 17.4] },
  { at: ['studio', 0.28], shape: 'drift', cards: { p: [0, 7, -6], s: 0 }, ...NAVY, cam: [-1.2, 1.5, 12.2], shift: [0.36, 0.02], clear: [0.42, -0.2], span: 0, spin: [0, 0, 0], sway: 1, swirl: 0.8, pulse: 0.9, r: 0.05, fog: [11, 40], lap: { p: [0, 0.1, 0], r: [0.06, -0.42, 0], s: 1 } },
  { at: ['studio', 0.8], cam: [0.6, 1.1, 11.6], lap: { r: [0.04, -0.1, 0] } },
  { at: ['monitor', 0.3], lap: { p: [-2, 6, -4], s: 0 }, mon: { p: [-0.2, 0.55, 0], r: [0, -0.3, 0], s: 1 }, box: { p: [1.7, -1.75, 1.5], r: [0.12, -0.5, 0], s: 0.5 } },
  { at: ['monitor', 0.8], cam: [-0.4, 0.8, 11.4], mon: { r: [0, 0.1, 0] }, box: { r: [0.12, -0.2, 0] } },
  { at: ['phone', 0.3], mon: { p: [2, 7, -4], s: 0 }, ph: { p: [-0.5, 0.1, 0], r: [0, 0.3, 0.05], s: 1.05 }, box: { p: [1.7, -1.4, -0.4], r: [0.12, -0.4, 0], s: 0.62 } },
  { at: ['phone', 0.8], cam: [0.5, 0.6, 10.2], ph: { r: [0, -0.2, -0.03] } },
  { at: ['end', 0.3], shape: 'city', ...DUSK, clear: [-0.2, -0.2], cam: [-3.4, 0.4, 13], look: [0, 0.35, 0], shift: [0, -0.32], ph: { p: [-1, -7, 0], s: 0 }, box: { p: [2, -7, 0], s: 0 }, r: 0.035, curtain: 1, sway: 0.5, flow: 0.14, freq: 5, fog: [12, 44] },
  { at: ['end', 0.95], cam: [3.4, 1.1, 11.5] },
]

const DOWN = [1.25, -Math.PI / 2, 0]
const tall = [
  { at: ['hero', 0.5], ...machine.tall, ...HALL, glowAt: [0.5, 0.68, 0.4], tags: 1, play: 1, par: 0.3, halo: 0.75 },
  { at: ['hero', 0.62] },
  { at: ['hero', 0.84], tags: 0 },
  { at: ['solo', 0.3], shape: 'solo', hold: 0, play: 0, ...NAVY, lit: [1, 0, 0], cam: [0, 0, 14], look: [0, 0, 0], shift: [0, 0.36], span: 5.7, pack: 1, clear: [-0.2, 0.36], fog: [24, 60], r: 0.05, tv: { p: [-0.75, 0, 0], s: 0.8 } },
  { at: ['solo', 0.93], tv: { p: [-1.05, 0, 0], s: 0.84 } },
  { at: ['drop', 0.08], ...DROPPED, cut: [1, 0, 0], sway: 1.6, halo: 0.4 },
  { at: ['drop', 0.36] },
  { at: ['drop', 0.6], cam: [0, 1.2, 14], look: [0, 0.4, 0], shift: [0, 0.32], tv: { p: [0, 0, 0], s: 0.47 } },
  { at: ['drop', 0.9], spin: [0, 0.08, 0] },
  { at: ['klusta', 0.32], shape: 'plug', ui: 0, ...BLUE, lit: [1, 1, 1], cut: [0, 0, 0], sway: 1, tv: { p: [0, 7, -6], s: 0 }, cam: [0, 0, 12], look: [0, 0, 0], shift: [0, 0.3], span: 5.2, pack: 1.8, spin: DOWN, box: { p: [0, 0, 0], r: [0, 0, 0], s: 1 }, flow: 0.4, freq: 5, fog: [16, 40], r: 0.046 },
  { at: ['klusta', 0.78], cam: [-1.5, 1, 10], spin: [1.05, -Math.PI / 2 + 0.18, 0] },
  { at: ['join', 0.08], ...NAVY, clear: [-0.2, -0.2], cam: [0, 9, 4], look: [0, -2, 0], shift: [0, 0], spin: DOWN, fov: 50, span: 0 },
  ...ride(1),
  ...back(machine.tall, 0.25),
  { at: ['live', 0.28], shape: 'out', ...MINT, hold: 0, tags: 0, ui: 0, play: 0, lit: [0, 1, 1], tv: { p: [0, 8, -8], s: 0 }, cards: { p: [0, 0, 0], r: [0, 0, 0], s: 1 }, cam: [-1, 0.4, 24], look: [0, -0.35, 0], span: 11.6, pack: 1, r: 0.036, flow: 0.3, freq: 7, pulse: 0.7, shift: [0, 0.27], spin: [0, 0, 0], swirl: 1, sway: 0.4, fog: [90, 200] },
  { at: ['live', 0.8], lit: [1, 1, 1], cam: [1, 0.6, 24] },
  { at: ['studio', 0.3], shape: 'drift', cards: { p: [0, 7, -6], s: 0 }, ...NAVY, clear: [-0.2, 0.4], cam: [0, 1.4, 14], shift: [0, 0.36], span: 5.5, pack: 2.2, spin: [0, 0, 0], sway: 1, swirl: 0.8, pulse: 0.9, r: 0.05, fog: [17, 50], lap: { p: [0, 0, 0], r: [0.06, -0.28, 0], s: 1 } },
  { at: ['studio', 0.85], lap: { r: [0.04, 0.1, 0] } },
  { at: ['monitor', 0.3], lap: { p: [-3, 6, -4], s: 0 }, mon: { p: [0, 0.6, 0], r: [0, -0.22, 0], s: 1 }, box: { p: [1.15, -1.7, 1.2], r: [0.2, -0.5, 0], s: 0.42 } },
  { at: ['monitor', 0.85], mon: { r: [0, 0.12, 0] } },
  { at: ['phone', 0.3], mon: { p: [3, 7, -4], s: 0 }, ph: { p: [-0.6, 0.1, 0], r: [0, 0.25, 0.04], s: 0.98 }, box: { p: [1.4, -1.2, -0.4], r: [0.2, -0.45, 0], s: 0.5 } },
  { at: ['phone', 0.85], ph: { r: [0, -0.15, -0.03] } },
  { at: ['end', 0.3], shape: 'city', ...DUSK, clear: [-0.2, -0.2], cam: [-3, 0.6, 14], look: [0, 0.4, 0], shift: [0, -0.5], span: 8, ph: { p: [-1, -8, 0], s: 0 }, box: { p: [2, -8, 0], s: 0 }, r: 0.035, curtain: 1, sway: 0.5, flow: 0.14, freq: 5, fog: [24, 60] },
  { at: ['end', 0.95], cam: [4, 1.6, 13] },
]
export default { wide, tall }
