import { useEffect, useRef, useState } from 'react'
import business from '../config/business'
import './cinema.css'

/**
 * Scroll film. A film camera builds itself (lib/cinemaScene.ts) while the services light up, turns to the
 * visitor, opens its iris, and the page goes through the lens to the clapperboard below.
 * Without WebGL or with reduced motion: title and services only.
 */
export default function CinemaSection() {
  const { cinema } = business
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(-1)
  const [still, setStill] = useState(false)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let stop: (() => void) | undefined
    let cancelled = false
    let timer = 0
    // Prepared at the first scroll, or once the opening is over: nothing competes with the first screen.
    const start = () => {
      window.clearTimeout(timer)
      window.removeEventListener('scroll', start)
      import('../lib/cinemaScene')
        .then((mod) => {
          if (cancelled || !section.current || !stage.current) return
          stop = mod.mountCinema(section.current, stage.current, { lines: business.cinema.lines.length, onStep: setStep, onLost: () => setStill(true) })
        })
        .catch(() => setStill(true))
    }
    window.addEventListener('scroll', start, { passive: true })
    timer = window.setTimeout(start, 5000)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      window.removeEventListener('scroll', start)
      stop?.()
    }
  }, [])

  return (
    <section ref={section} id="cinema" aria-labelledby="cinema-title" className="cine" data-still={still || undefined}>
      <div ref={stage} className="cine-stage">
        <div className="cine-text container-x">
          <h2 id="cinema-title" className="font-logo text-[clamp(1.9rem,8.4vw,3.4rem)] leading-[1.1] font-semibold text-plum">
            {cinema.title}
          </h2>
          <ul className="mt-3 text-[16px] leading-[1.65] lg:text-[19px]">
            {cinema.lines.map((line, i) => (
              <li key={line} data-on={i <= step || undefined}>{line}</li>
            ))}
          </ul>
        </div>
        <p aria-hidden className="cine-cue font-logo">{cinema.cue}</p>
      </div>
    </section>
  )
}
