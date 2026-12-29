import { INDIGO, NIGHT } from './worlds.js'

const wide = [
  { at: ['intro', 0.5], shape: 'plug', ...NIGHT, cam: [-3.4, 3, 10], look: [0, 0, 0], shift: [0.36, 0.02], box: { p: [0, 0, 0], r: [0, 0, 0], s: 1 }, flow: 0.3, freq: 5, fog: [12, 34], clear: [0.5, -0.2] },
  { at: ['intro', 1], shape: 'mark', ...INDIGO, cam: [0, 0.4, 18], box: { p: [0, -3, 0], s: 0 }, spin: [0, -0.2, 0], fog: [30, 90] },
]
const tall = [
  { at: ['intro', 0.5], shape: 'plug', ...NIGHT, cam: [0, 0, 13], shift: [0, 0.52], span: 7.6, spin: [1.25, -Math.PI / 2, 0], box: { p: [0, 0, 0], r: [0, 0, 0], s: 1 }, flow: 0.3, freq: 5, fog: [22, 60], clear: [-0.2, 0.62] },
  { at: ['intro', 1], cam: [1, 2, 13] },
]
export default { wide, tall }
