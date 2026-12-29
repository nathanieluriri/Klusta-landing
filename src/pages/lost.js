import { BLUE, DROPPED } from './worlds.js'

const wide = [
  { at: ['intro', 0.5], shape: 'solo', ...DROPPED, cam: [-2.5, 2.8, 10.5], look: [2.6, 0.4, 0], shift: [0.4, 0], lit: [0, 0, 0], cut: [1, 0, 0], clear: [0.5, -0.2] },
  { at: ['intro', 1], shape: 'mark', ...BLUE, cam: [0, 0.4, 18], spin: [0, -0.2, 0], lit: [1, 1, 1], cut: [0, 0, 0], r: 0.046, fog: [30, 90] },
]
const tall = [
  { at: ['intro', 0.5], shape: 'solo', ...DROPPED, cam: [0, 4.4, 9.5], look: [0, 0, 0], shift: [0, 0.32], span: 7, spin: [0, 0.4, 0], lit: [0, 0, 0], cut: [1, 0, 0], clear: [-0.2, 0.4] },
  { at: ['intro', 1], cam: [1, 4, 10] },
]
export default { wide, tall }
