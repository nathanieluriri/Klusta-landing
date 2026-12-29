import { BLUE, DAY } from './worlds.js'

const wide = [
  { at: ['intro', 0.5], shape: 'strips', ...BLUE, cam: [-2, 0.4, 12.5], shift: [0.38, 0], clear: [0.5, -0.2], spin: [0, -0.5, 0.1], r: 0.06, sway: 1.4, flow: 0.24, freq: 4, fog: [14, 50] },
  { at: ['intro', 1], shape: 'cloth', r: 0.09, cam: [0, 0.8, 10], spin: [0.1, -0.35, 0.05] },
  { at: ['end', 0.4], shape: 'mark', ...DAY, cam: [-3, 0.4, 18], look: [0, 0, 0], shift: [0.44, 0], spin: [0, -0.3, 0], r: 0.046, sway: 0.7, fog: [30, 90], freq: 2 },
]
const tall = [
  { at: ['intro', 0.5], shape: 'strips', ...BLUE, cam: [0, 0, 14], shift: [0, 0.3], clear: [-0.2, 0.4], span: 7, spin: [0.1, 0.3, -0.5], r: 0.06, sway: 1.4, flow: 0.24, freq: 4, fog: [20, 60] },
  { at: ['intro', 1], shape: 'cloth', r: 0.09, spin: [0, -0.2, -0.3] },
  { at: ['end', 0.4], shape: 'mark', ...DAY, cam: [0, 0.4, 20], shift: [0, 0.36], span: 9, spin: [0, -0.25, 0], r: 0.046, sway: 0.7, fog: [40, 120], freq: 2 },
]
export default { wide, tall }
