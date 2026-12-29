import { BLUE, DROPPED, DUSK, MINT, NAVY } from './worlds.js'

const wide = [
  { at: ['intro', 0.5], shape: 'city', ...DUSK, cam: [-3.4, 0.5, 13], look: [0, 0.35, 0], shift: [0, -0.34], r: 0.035, curtain: 1, sway: 0.5, flow: 0.14, freq: 5, fog: [12, 44] },
  { at: ['intro', 1], ...NAVY, glowAt: [0.5, 0.42, 0.4], cam: [2.6, 1.6, 11], look: [0, 0.3, 0] },
  { at: ['dance', 0.35], shape: 'strips', clear: [0.44, -0.2], ...DROPPED, curtain: 0, cam: [-2, 0.4, 12], look: [0, 0, 0], shift: [0.34, 0], spin: [0, -0.5, 0.1], lit: [1, 0.15, 0.15], r: 0.06, sway: 1.6, fog: [14, 50] },
  { at: ['dance', 0.85], spin: [0.1, -0.2, 0.05] },
  { at: ['cloth', 0.35], shape: 'cloth', ...MINT, lit: [1, 1, 1], r: 0.112, cam: [-3, 0.6, 9.6], shift: [0.36, 0], spin: [0.1, -0.75, 0.12], sway: 2.6, pulse: 0.12, flow: 0.2, fog: [14, 50] },
  { at: ['cloth', 0.85], cam: [0.6, 1, 8.8], spin: [-0.1, -0.35, 0.05] },
  { at: ['words', 0.35], shape: 'mark', ...BLUE, r: 0.046, pulse: 0.9, sway: 1, cam: [-3, 0.4, 18], look: [0, 0, 0], shift: [0.42, 0], spin: [0, -0.4, 0], fog: [30, 90], freq: 2 },
  { at: ['words', 0.9], spin: [0, 0.1, 0] },
]
const tall = [
  { at: ['intro', 0.5], shape: 'city', ...DUSK, cam: [-3, 0.6, 14], look: [0, 0.4, 0], shift: [0, -0.36], span: 8, r: 0.035, curtain: 1, sway: 0.5, flow: 0.14, freq: 5, fog: [24, 60] },
  { at: ['intro', 1], ...NAVY, glowAt: [0.5, 0.42, 0.4], cam: [3, 1.6, 13] },
  { at: ['dance', 0.4], shape: 'strips', clear: [-0.2, 0.36], ...DROPPED, curtain: 0, cam: [0, 0, 14], look: [0, 0, 0], shift: [0, 0.3], span: 7, spin: [0.1, 0.3, -0.5], lit: [1, 0.15, 0.15], r: 0.06, sway: 1.6, fog: [20, 60] },
  { at: ['dance', 0.85], spin: [0, -0.2, -0.3] },
  { at: ['cloth', 0.35], shape: 'cloth', ...MINT, lit: [1, 1, 1], r: 0.112, cam: [0, 0, 11], span: 6, shift: [0, 0.34], spin: [0.2, -0.5, 0.3], sway: 2.6, pulse: 0.12, flow: 0.2 },
  { at: ['cloth', 0.85], spin: [-0.2, 0.3, 0.15] },
  { at: ['words', 0.35], shape: 'mark', ...BLUE, r: 0.046, pulse: 0.9, sway: 1, cam: [0, 0.4, 20], shift: [0, 0.36], span: 9, spin: [0, -0.4, 0], fog: [40, 120], freq: 2 },
  { at: ['words', 0.9], spin: [0, 0.1, 0] },
]
export default { wide, tall }
