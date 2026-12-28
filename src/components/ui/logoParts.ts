/**
 * The CB emblem, traced from the printed card (source-photos/carte-recto.jpg).
 * Grid: 825 × 630. The ribbon (stem) of the card front goes up from the B, between STEM.x0 and STEM.x1.
 */
export const LOGO_W = 825
export const LOGO_H = 630
export const STEM = { x0: 435, x1: 529 }

const B_REST =
  'H638A187 187 0 0 1 774.3 315A187 187 0 0 1 683 624.5L612 513.7A71 71 0 0 0 606 372H431V258H608A71 71 0 0 0 608 116H435Z'
export const LOGO_B = `M435 0${B_REST}`
/** The B with its ribbon, `up` units long. */
export const logoBWithStem = (up: number) => `M435 ${-up}H529V0${B_REST}`
export const LOGO_C = 'M388 256H187A187 187 0 0 0 187 630H637L574 514H214A71 71 0 0 1 214 372H388Z'

/** Centre lines, used as animated masks: the ribbon falls and writes the B, then the C. One stroke each: dashes restart at every M. */
export const drawB = (up: number) => `M482 ${-up}V58H638A129 129 0 0 1 638 315H431H638A129 129 0 0 1 638 572H590`
export const DRAW_C = 'M660 572H187A129 129 0 0 1 187 314H400'
