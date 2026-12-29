import { DRAINED, INDIGO } from './worlds.js'

const wide = [
  { at: ['intro', 0.5], shape: 'idle', ...DRAINED, cam: [-2.5, 2.8, 10.5], look: [0, -0.2, 0], shift: [0.34, -0.16], litB: 0.5, clear: [0.5, -0.2] },
  { at: ['intro', 1], shape: 'mark', ...INDIGO, cam: [0, 0.4, 18], spin: [0, -0.2, 0], litB: 1, r: 0.046, fog: [30, 90] },
]
const tall = [
  { at: ['intro', 0.5], shape: 'idle', ...DRAINED, cam: [0, 4.4, 9.5], look: [0, 0, 0], shift: [0, 0.32], span: 7, spin: [0, 0.4, 0], litB: 0.5, clear: [-0.2, 0.4] },
  { at: ['intro', 1], cam: [1, 4, 10] },
]
export default { wide, tall }
