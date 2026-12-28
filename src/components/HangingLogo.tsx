import { useEffect, useRef, useState } from 'react'
import { DRAW_C, LOGO_C, LOGO_H, LOGO_W, drawB, logoBWithStem } from './ui/logoParts'
import './hanging.css'

/** Ribbon length in logo units: always longer than the space above the emblem. */
const UP = 1100

/**
 * The emblem hanging from the top of the screen by its ribbon, as on the card.
 * 1. SVG, present in the HTML: the ribbon falls and writes the logo (CSS only).
 * 2. Then a 3D twin (lib/logoScene.ts) takes its place: it swings, and turns under the finger.
 * Without WebGL, or with reduced motion, the SVG stays.
 */
export default function HangingLogo() {
  const box = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const [live, setLive] = useState(false)
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let stop: (() => void) | undefined
    let cancelled = false
    const drawn = Promise.all(svg.current?.getAnimations({ subtree: true }).map((a) => a.finished) ?? [])
    // three.js (the heaviest file) waits for the text, the fonts and the drawing.
    drawn
      .then(() => import('../lib/logoScene'))
      .then((mod) => {
        if (cancelled || !box.current || !svg.current) return
        stop = mod.mountLogo(box.current, svg.current, { onReady: () => setLive(true), onLost: () => setLive(false), onTouch: () => setTouched(true) })
      })
      .catch(() => {})
    return () => {
      cancelled = true
      stop?.()
    }
  }, [])

  return (
    <div ref={box} className="hl-box" data-live={live || undefined}>
      <svg ref={svg} viewBox={`0 0 ${LOGO_W} ${LOGO_H}`} className="hl-svg" aria-hidden>
        <defs>
          <mask id="hl-b" maskUnits="userSpaceOnUse" x={-200} y={-UP} width={1300} height={UP + 900}>
            <path className="hl-draw hl-draw-b" d={drawB(UP)} pathLength={1} />
          </mask>
          <mask id="hl-c" maskUnits="userSpaceOnUse" x={-200} y={0} width={1300} height={900}>
            <path className="hl-draw hl-draw-c" d={DRAW_C} pathLength={1} />
          </mask>
        </defs>
        <g fill="var(--color-berry)">
          <path mask="url(#hl-b)" d={logoBWithStem(UP)} />
          <path mask="url(#hl-c)" d={LOGO_C} />
        </g>
      </svg>
      {live && (
        <p aria-hidden className="hl-hint" data-off={touched || undefined}>
          Faites-le tourner
        </p>
      )}
    </div>
  )
}
