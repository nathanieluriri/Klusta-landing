import { PIC } from '../stage/shapes.js'

/* The picture, its strip and the plugs. The stage fits this to the layout, so both plug scenes match. */
const rig = (p) => ({ shape: 'feed', hold: 1, ui: 1, spin: [0, 0, 0], move: [0, 0, 0], tv: { p: [p.x, p.y, 0], r: [0, 0, 0], s: p.s }, flow: 0.55, freq: 6, sway: 1, r: 0.056, fog: [60, 160], clear: [-0.2, -0.2] })
export const machine = { wide: { ...rig(PIC.wide), cam: [PIC.wide.x - 0.6, 0.5, 17], look: [PIC.wide.x, 0, 0] }, tall: { ...rig(PIC.tall), cam: [0, 0.3, 17], look: [0, 0, 0] } }
