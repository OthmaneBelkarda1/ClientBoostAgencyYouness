import { useEffect, useRef, useState } from 'react'
import { CalendarDays, Camera, Film, Megaphone, PenTool, Sparkles, type LucideIcon } from 'lucide-react'
import business from '../config/business'
import type { NeedIconId } from '../config/types'
import { messageLink } from '../lib/links'
import Reveal from './ui/Reveal'
import { WhatsAppIcon } from './ui/icons'
import './slate.css'

const ICONS: Record<NeedIconId, LucideIcon> = { shooting: Camera, film: Film, ads: Megaphone, content: Sparkles, branding: PenTool, events: CalendarDays }

/** A film slate the visitor fills in by choosing: it claps, and what is written on it is the WhatsApp message. */
export default function BriefSection() {
  const { brief, company, profile } = business
  const [needs, setNeeds] = useState<string[]>([])
  const [timing, setTiming] = useState('')
  const [take, setTake] = useState(1)
  // Set in the browser only: the page's HTML is written at build time.
  const [date, setDate] = useState('')
  const stick = useRef<HTMLDivElement>(null)

  useEffect(() => setDate(new Date().toLocaleDateString('fr-FR')), [])

  const clap = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    stick.current?.animate(
      [
        { transform: 'rotate(-15deg)', easing: 'cubic-bezier(0.6, 0, 1, 0.6)' },
        { transform: 'rotate(0deg)', offset: 0.24 },
        { transform: 'rotate(-3deg)', offset: 0.36 },
        { transform: 'rotate(0deg)', offset: 0.46, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        { transform: 'rotate(-15deg)' },
      ],
      { duration: 620 },
    )
  }
  const changed = () => {
    setTake((t) => t + 1)
    clap()
  }
  const toggle = (title: string) => {
    setNeeds((list) => (list.includes(title) ? list.filter((t) => t !== title) : [...list, title]))
    changed()
  }
  const pickTiming = (t: string) => {
    setTiming((current) => (current === t ? '' : t))
    changed()
  }

  const project = brief.needs.map((n) => n.title).filter((t) => needs.includes(t)).join(' + ')
  const message = [brief.greeting, project && `Projet : ${project}`, timing && `Délai : ${timing}`].filter(Boolean).join('\n')

  return (
    <section id="brief" aria-labelledby="brief-title" className="bg-[#1e2028] py-12 lg:py-20">
      <div className="container-x lg:grid lg:grid-cols-2 lg:items-center lg:gap-14">
        <Reveal>
          <h2 id="brief-title" className="font-logo text-[clamp(1.75rem,7.6vw,2.6rem)] leading-[1.12] font-semibold text-plum text-balance">
            {brief.title}
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{brief.subtitle}</p>

          <div className="slate" role="status" aria-label="Votre brief">
            <div ref={stick} aria-hidden className="slate-stick" />
            <div aria-hidden className="slate-base" />
            <dl className="slate-board">
              <div className="slate-wide">
                <dt>Projet</dt>
                <dd className="slate-chalk" data-empty={!project || undefined}>{project || 'À vous de choisir'}</dd>
              </div>
              <div className="slate-wide">
                <dt>Délai</dt>
                <dd className="slate-chalk" data-empty={!timing || undefined}>{timing || 'À définir'}</dd>
              </div>
              <div>
                <dt>Production</dt>
                <dd>{company.name}</dd>
              </div>
              <div>
                <dt>Date</dt>
                <dd>{date || ' '}</dd>
              </div>
              <div>
                <dt>Head of Production</dt>
                <dd>{profile.firstName} {profile.lastName}</dd>
              </div>
              <div>
                <dt>Prise</dt>
                <dd className="tabular-nums">{take}</dd>
              </div>
            </dl>
          </div>
        </Reveal>

        <Reveal delay={0.05} className="mt-7 lg:mt-0">
          <fieldset>
            <legend className="text-[15px] font-semibold text-plum">{brief.needsLabel}</legend>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {brief.needs.map((n) => {
                const Icon = ICONS[n.icon]
                const on = needs.includes(n.title)
                return (
                  <button
                    key={n.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(n.title)}
                    className={`pressable flex min-h-[92px] flex-col items-start justify-between rounded-2xl p-3.5 text-left ring-1 ${on ? 'bg-berry text-on-primary ring-berry' : 'bg-cream text-plum ring-line hover:ring-berry/50'}`}
                  >
                    <Icon size={20} strokeWidth={1.8} className={on ? '' : 'text-berry'} />
                    <span className="mt-3 text-[15px] leading-tight font-semibold">{n.title}</span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          <fieldset className="mt-6">
            <legend className="text-[15px] font-semibold text-plum">{brief.timingLabel}</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {brief.timings.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={timing === t}
                  onClick={() => pickTiming(t)}
                  className={`pressable h-11 rounded-full px-4 text-[13.5px] font-medium whitespace-nowrap ring-1 ${timing === t ? 'bg-berry text-on-primary ring-berry' : 'bg-cream text-plum ring-line hover:ring-berry/50'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </fieldset>

          <a
            href={messageLink(business, message)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={clap}
            className="pressable mt-7 flex h-14 items-center justify-center gap-2.5 rounded-2xl bg-[#25D366] text-[15.5px] font-semibold text-[#0b2a17] hover:brightness-105"
          >
            <WhatsAppIcon size={21} />
            {brief.cta}
          </a>
        </Reveal>
      </div>
    </section>
  )
}
