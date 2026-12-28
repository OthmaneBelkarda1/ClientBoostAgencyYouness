import { Share2 } from 'lucide-react'
import business from '../config/business'
import HangingLogo from './HangingLogo'
import ContactActions from './ContactActions'

/** Top of the page, laid out like the printed card: hanging emblem, name of the agency, the person, the contact actions. */
export default function Hero({ onShare }: { onShare: () => void }) {
  const { company, logo, profile } = business

  return (
    <header className="relative isolate overflow-hidden bg-[radial-gradient(120%_60%_at_50%_24%,var(--color-blush)_0%,var(--color-cream)_70%)]">
      <nav className="container-x absolute inset-x-0 top-0 z-10 flex items-center justify-between pt-[max(1rem,env(safe-area-inset-top))]" aria-label="En-tête">
        <p className="text-[13px] text-muted">{company.eyebrow}</p>
        <button
          type="button"
          onClick={onShare}
          aria-label="Partager la carte"
          className="pressable grid size-11 place-items-center rounded-full bg-surface text-berry ring-1 ring-line hover:ring-berry/40"
        >
          <Share2 size={17} strokeWidth={1.9} />
        </button>
      </nav>

      <HangingLogo />

      <div className="container-x pb-10 text-center lg:pb-16">
        <h1 className="rise-in font-logo text-[clamp(1.3rem,6.3vw,2.1rem)] leading-tight tracking-[0.02em] whitespace-nowrap text-plum">
          {logo.wordmark.primary}
          <span className="mt-0.5 block text-[0.56em] tracking-[0.09em] text-muted">{logo.wordmark.secondary}</span>
        </h1>

        <div className="rise-in mx-auto mt-6 max-w-[420px]" style={{ animationDelay: '0.12s' }}>
          <p className="font-logo text-[clamp(1.6rem,7.6vw,2rem)] leading-tight font-semibold text-berry">
            {profile.firstName} {profile.lastName}
          </p>
          <p className="mt-1 text-[14.5px] text-plum/90">{[profile.role, profile.qualification].filter(Boolean).join(' & ')}</p>
          <div className="mt-5">
            <ContactActions />
          </div>
        </div>
      </div>
    </header>
  )
}
