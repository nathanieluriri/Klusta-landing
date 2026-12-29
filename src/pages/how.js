import { INDIGO, NIGHT, TANGERINE } from './worlds.js'

const wide = [
  { at: ['intro', 0.5], shape: 'two', ...INDIGO, cam: [-7, 1.4, 11], look: [1.5, 0.2, 0], shift: [0.2, 0.06], freq: 5, flow: 0.24, r: 0.056, clear: [0.46, -0.2] },
  { at: ['give', 0.35], cam: [-2, 0.6, 9], look: [0, 0.2, 0], shift: [0.38, 0], spin: [0, -0.7, 0] },
  { at: ['give', 0.8], cam: [1, 1.6, 9.5], spin: [0, -0.35, 0] },
  { at: ['split', 0.3], shape: 'plug', ...NIGHT, r: 0.046, cam: [-1.6, 5.4, 8.6], look: [0.2, 0, 0], shift: [0.4, 0], spin: [0, 0, 0], box: { p: [0, 0, 0], r: [0, 0, 0], s: 1 }, fog: [13, 34], flow: 0.5 },
  { at: ['split', 0.85], cam: [-3.6, 2.2, 6.6], look: [-0.4, 0, 0], spin: [0, -0.35, 0] },
  { at: ['one', 0.14], cam: [3, 2.4, 6.6], look: [2, 0.2, 0], box: { p: [0.6, 5.4, -1] } },
  { at: ['one', 0.34], cam: [7.6, 2.2, 6.2], look: [3.4, 0.3, 0], shift: [0.3, 0], spin: [0, 0.1, 0] },
  { at: ['one', 0.85], shape: 'far', cam: [2, 1.2, 9], look: [1, 0, 0], box: { p: [0.6, 9, -1], s: 0.4 }, r: 0.056 },
  { at: ['about', 0.3], shape: 'cloth', ...TANGERINE, box: { p: [-1, -12, 0], s: 0 }, cam: [-3, 0.4, 9], look: [0, 0, 0], shift: [0.34, 0], spin: [0, -0.7, 0], sway: 2.4, pulse: 0.4, fog: [14, 50], r: 0.09 },
  { at: ['about', 0.9], cam: [1, 1, 8.6], spin: [0.2, -0.35, 0] },
]
const DOWN = [1.25, -Math.PI / 2, 0]
const tall = [
  { at: ['intro', 0.5], shape: 'two', ...INDIGO, cam: [0, 0, 13], look: [0, 0, 0], shift: [0, 0.2], spin: [0.2, 0.5, -1.35], freq: 5, flow: 0.24, r: 0.056, clear: [-0.2, 0.36] },
  { at: ['give', 0.4], spin: [0.1, -0.4, -1.57], cam: [0, 0, 10], span: 5.8 },
  { at: ['give', 0.8], spin: [0, 0.3, -1.7] },
  { at: ['split', 0.3], shape: 'plug', ...NIGHT, r: 0.046, cam: [0, 0, 12], shift: [0, 0.32], span: 5.2, spin: DOWN, box: { p: [0, 0, 0], r: [0, 0, 0], s: 1 }, fog: [16, 40], flow: 0.5 },
  { at: ['split', 0.85], cam: [1.2, 1.6, 10], spin: [1.0, -1.4, 0] },
  { at: ['one', 0.35], cam: [0, -3.4, 10], look: [0, -3, 0], spin: DOWN },
  { at: ['one', 0.85], shape: 'far', cam: [0, 0, 11], look: [0, 0, 0], spin: [0, 0.2, -1.5], box: { p: [-9, 0, 0], s: 0.5 }, r: 0.056, span: 4 },
  { at: ['about', 0.35], shape: 'cloth', ...TANGERINE, box: { p: [-1, -12, 0], s: 0 }, cam: [0, 0, 10], shift: [0, 0.34], spin: [0.2, -0.5, 0.25], sway: 2.4, pulse: 0.4, fog: [20, 60], r: 0.09, span: 6 },
  { at: ['about', 0.9], spin: [-0.2, 0.4, 0.1] },
]
export default { wide, tall }
