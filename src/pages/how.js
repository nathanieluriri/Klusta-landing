import { BLUE, DAY, MINT, NAVY } from './worlds.js'

const wide = [
  { at: ['intro', 0.5], shape: 'apart', ...DAY, cam: [-7, 1.4, 11.5], look: [1.5, 0, 0], shift: [0.3, 0], freq: 5, flow: 0.24, r: 0.056, clear: [0.64, -0.2] },
  { at: ['give', 0.35], ...NAVY, clear: [0.5, -0.2], cam: [-2, 0.6, 10], look: [0, 0, 0], shift: [0.38, 0], spin: [0, -0.7, 0] },
  { at: ['give', 0.8], cam: [1, 1.6, 10], spin: [0, -0.35, 0] },
  { at: ['split', 0.3], shape: 'plug', ...BLUE, r: 0.046, cam: [-1.6, 5.4, 8.6], look: [0.2, 0, 0], shift: [0.4, 0], spin: [0, 0, 0], box: { p: [0, 0, 0], r: [0, 0, 0], s: 1 }, fog: [13, 34], flow: 0.5 },
  { at: ['split', 0.85], cam: [-3.6, 2.4, 7], look: [-0.4, 0, 0], spin: [0, -0.35, 0] },
  { at: ['cut', 0.22], shape: 'feed', ...DAY, play: 1, box: { p: [-2, 6, -2], s: 0 }, swirl: 1.4, cam: [-2.8, 0.9, 17], look: [-0.6, 0, 0], span: 17.8, shift: [0, 0.4], clear: [-0.2, -0.2], spin: [0, 0, 0], r: 0.05, flow: 0.5, freq: 6, fog: [30, 90], tv: { p: [4.6, 0, 0], r: [0, -0.1, 0], s: 1.08 } },
  { at: ['cut', 0.84], cam: [0.8, 1.6, 16.4] },
  { at: ['about', 0.3], shape: 'cloth', ...MINT, play: 0, tv: { p: [9, 0, -8], s: 0 }, cam: [-3, 0.4, 9], look: [0, 0, 0], span: 0, clear: [0.44, -0.2], shift: [0.38, 0], spin: [0, -0.7, 0], sway: 2.2, pulse: 0.4, fog: [14, 50], r: 0.09 },
  { at: ['about', 0.9], cam: [1, 1, 8.6], spin: [0.2, -0.35, 0] },
]
const DOWN = [1.25, -Math.PI / 2, 0]
const tall = [
  { at: ['intro', 0.5], shape: 'apart', ...DAY, cam: [0, 0, 13], look: [0, 0, 0], shift: [0, 0.2], spin: [0.2, 0.5, -1.35], freq: 5, flow: 0.24, r: 0.056, clear: [-0.2, 0.36], fog: [30, 90] },
  { at: ['give', 0.4], ...NAVY, spin: [0.1, -0.3, -1.57], cam: [0, 0, 11], span: 6 },
  { at: ['give', 0.8], spin: [0, 0.3, -1.7] },
  { at: ['split', 0.3], shape: 'plug', ...BLUE, r: 0.046, cam: [0, 0, 12], shift: [0, 0.32], span: 5.2, spin: DOWN, box: { p: [0, 0, 0], r: [0, 0, 0], s: 1 }, fog: [16, 40], flow: 0.5 },
  { at: ['split', 0.85], cam: [1.2, 1.6, 10], spin: [1.0, -1.4, 0] },
  { at: ['cut', 0.25], shape: 'feed', ...DAY, play: 1, box: { p: [0, 7, -3], s: 0 }, swirl: 1.4, par: 0.4, cam: [0, 1.6, 17], look: [0, 1.6, 0], span: 5.7, pack: 2.2, shift: [0, 0.7], spin: [0, 0, 0], r: 0.05, flow: 0.5, freq: 6, fog: [40, 120], tv: { p: [0, 0, 0], r: [0, 0, 0], s: 0.86 } },
  { at: ['cut', 0.85], spin: [0, 0.12, 0] },
  { at: ['about', 0.35], shape: 'cloth', ...MINT, play: 0, tv: { p: [0, 8, -8], s: 0 }, cam: [0, 0, 10], look: [0, 0, 0], shift: [0, 0.4], clear: [-0.2, 0.5], spin: [0.2, -0.5, 0.25], sway: 2.2, pulse: 0.4, fog: [20, 60], r: 0.09, span: 6 },
  { at: ['about', 0.9], spin: [-0.2, 0.4, 0.1] },
]
export default { wide, tall }
