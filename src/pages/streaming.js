import { AFTER_DARK, DRAINED, NIGHT, PINK } from './worlds.js'

const wide = [
  { at: ['intro', 0.5], shape: 'play', ...AFTER_DARK, cam: [-4, 1, 11.5], shift: [0.42, 0], spin: [0, -0.35, 0], r: 0.05, flow: 0.25 },
  { at: ['intro', 0.95], spin: [0.1, 0.35, 0], cam: [0, 0, 9] },
  { at: ['busy', 0.3], shape: 'ring', ...DRAINED, cam: [0, 0.2, 10.5], shift: [0.4, 0], spin: [0, -0.35, 0], litB: 0, whirl: -1.4, ph2: { p: [0, 0, 0.4], r: [0, 0.1, 0.06], s: 0.62 } },
  { at: ['busy', 0.8], spin: [0, 0.05, 0], cam: [0, 0.2, 9.4], ph2: { r: [0.1, -0.3, -0.08] } },
  { at: ['hand', 0.3], shape: 'plug', ...NIGHT, litB: 1, whirl: 0, clear: [0.4, -0.2], cam: [-2.6, 3, 10.5], look: [0.3, 0.4, 0], shift: [0.28, 0], spin: [0, 0, 0], flow: 0.5, freq: 5, fog: [12, 34], box: { p: [0, 0, 0], r: [0, 0, 0], s: 1 }, ph2: { p: [-0.9, 2.3, 0.4], r: [-0.5, 0.35, 0.25], s: 0.42 } },
  { at: ['hand', 0.85], cam: [2.4, 1.8, 7.8], look: [0.3, 0.2, 0], ph2: { p: [-0.2, 0.62, 0.1], r: [-1.5, 0, 0.35], s: 0.36 } },
  { at: ['watch', 0.3], shape: 'hall', ...AFTER_DARK, cam: [-2.4, 0.5, 13], look: [0, 0, 0], shift: [0.38, 0], spin: [0, 0.12, 0], box: { p: [0, -6, 0], s: 0 }, ph2: { p: [-3, -5, 2], s: 0 }, tv: { p: [0, 0, -0.25], s: 1 }, fog: [16, 40], freq: 3 },
  { at: ['watch', 0.62], cam: [0, 0, 9.6], spin: [0, -0.06, 0] },
  { at: ['watch', 0.95], cam: [0, 0, 8], spin: [0, 0, 0] },
  { at: ['next', 0.4], shape: 'drift', ...PINK, cam: [0, 0, 11.5], tv: { p: [0, 0, -14], s: 0 }, shift: [0.32, 0], spin: [0, 0.4, 0], r: 0.06, fog: [12, 60], ph1: { p: [-1.2, 0, 0], r: [0, 0.4, 0.05], s: 0.95 }, ph2: { p: [1.2, -0.2, 0.3], r: [0, -0.6, -0.05], s: 0.95 } },
]
const tall = [
  { at: ['intro', 0.5], shape: 'play', ...AFTER_DARK, cam: [0.9, 0, 15], look: [0.9, 0, 0], shift: [0, 0.26], spin: [0.1, -0.4, 0], span: 8.4, r: 0.05, flow: 0.25, fog: [30, 90] },
  { at: ['intro', 0.95], spin: [-0.2, 0.4, 0] },
  { at: ['busy', 0.35], shape: 'ring', ...DRAINED, cam: [0, 0, 13], look: [0, 0, 0], span: 5.2, shift: [0, 0.3], spin: [0, -0.3, 0], litB: 0, whirl: -1.4, ph2: { p: [0, 0, 0.4], r: [0, 0.1, 0.06], s: 0.62 } },
  { at: ['busy', 0.8], spin: [0, 0.2, 0], ph2: { r: [0.1, -0.3, -0.08] } },
  { at: ['hand', 0.32], shape: 'plug', ...NIGHT, litB: 1, whirl: 0, clear: [-0.2, 0.38], cam: [0, 0, 13], shift: [0, 0.26], span: 5.4, spin: [1.2, -Math.PI / 2, 0], flow: 0.5, freq: 5, fog: [20, 50], box: { p: [0, 0, 0], r: [0, 0, 0], s: 1 }, ph2: { p: [-3.6, 2.6, 0], r: [-1.5, 0, 1.2], s: 0.42 } },
  { at: ['hand', 0.85], ph2: { p: [0, 0.66, 0], r: [-1.57, 0, 1.75], s: 0.34 } },
  { at: ['watch', 0.35], shape: 'hall', ...AFTER_DARK, cam: [0, 0.4, 13], span: 5.7, spin: [0, 0.14, 0], shift: [0, 0.3], box: { p: [0, -6, 0], s: 0 }, ph2: { p: [0, -7, 2], s: 0 }, tv: { p: [0, 0, -0.25], s: 1 }, fog: [18, 46], freq: 3 },
  { at: ['watch', 0.9], spin: [-0.08, -0.12, 0] },
  { at: ['next', 0.45], shape: 'drift', ...PINK, cam: [0, 0, 14], tv: { p: [0, 0, -14], s: 0 }, spin: [0, 0, 0], span: 5.4, r: 0.06, fog: [16, 60], ph1: { p: [-1.05, 0.2, 0], r: [0, 0.4, 0.05], s: 0.95 }, ph2: { p: [1.05, -0.2, 0.3], r: [0, -0.4, -0.05], s: 0.95 } },
]
export default { wide, tall }
