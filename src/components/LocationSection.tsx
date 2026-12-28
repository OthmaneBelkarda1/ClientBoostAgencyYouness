import type { CSSProperties } from 'react'
import { m } from 'framer-motion'
import { Copy, Navigation } from 'lucide-react'
import business from '../config/business'
import { directionsLink, fullAddress, mapEmbedLink, hasLocation, telLink } from '../lib/links'
import { useToast } from '../hooks/useToast'
import { EASE } from './ui/Reveal'

/** The gold band at the bottom of the printed card: same tokens, colours swapped. */
const BAND = {
  '--color-cream': business.theme.primary,
  '--color-plum': business.theme.onPrimary,
  '--color-muted': '#4a3c17',
  '--color-berry': business.theme.onPrimary,
  '--color-berry-dark': '#343744',
  '--color-on-primary': business.theme.primary,
} as CSSProperties

/** Rendered only when an address or a Google Maps link is configured. */
export default function LocationSection() {
  return hasLocation(business) ? <Location /> : null
}

function Location() {
  const toast = useToast()
  const { contact, company, social } = business
  const address = fullAddress(business)
  const embed = mapEmbedLink(business)
  const links = [
    ...(contact.phone ? [{ href: telLink(contact.phone), label: contact.phoneDisplay ?? contact.phone, external: false }] : []),
    ...social.map((p) => ({ href: p.url, label: p.handle ?? p.label, external: true })),
    ...(contact.website ? [{ href: contact.website, label: contact.websiteDisplay ?? contact.website, external: true }] : []),
  ]

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${company.name}, ${address}`)
      toast('Adresse copiée')
    } catch {
      toast(address)
    }
  }

  return (
    <section id="adresse" aria-labelledby="adresse-title" style={BAND} className="relative overflow-hidden bg-cream pb-[max(2.5rem,calc(env(safe-area-inset-bottom)+2rem))] text-plum lg:pb-16">
      <div className="container-x">
        <div className="mx-auto max-w-xl text-center">
          {/* The ribbon comes back: the map hangs from it, as the logo does at the top. */}
          {/* The full-height wrapper is what is observed: a ribbon scaled to 0 has no area to detect. */}
          <m.div aria-hidden initial="up" whileInView="down" viewport={{ once: true }} className="h-16">
            <m.span
              variants={{ up: { scaleY: 0 }, down: { scaleY: 1 } }}
              transition={{ duration: 0.7, ease: EASE }}
              className="mx-auto block h-full w-3.5 origin-top bg-plum"
            />
          </m.div>
          {embed && (
            <iframe
              src={embed}
              title={`Carte Google Maps : ${company.name}, ${address}`}
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="block h-64 w-full rounded-2xl border-4 border-plum bg-plum sm:h-80"
            />
          )}

          <h2 id="adresse-title" className="mt-7 font-logo text-[clamp(1.45rem,6.4vw,2rem)] leading-[1.2] font-semibold text-balance">
            {contact.address?.street || 'Retrouvez-nous sur Google Maps'}
          </h2>
          {contact.address && (
            <p className="mt-1.5 text-[15px] text-muted">
              {contact.address.details && <>{contact.address.details}<br /></>}
              {contact.address.city}, {contact.address.country}
            </p>
          )}

          <div className={`mt-5 grid gap-2 ${contact.address ? 'grid-cols-[1fr_auto]' : ''}`}>
            <a
              href={directionsLink(business)}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable flex h-13 items-center justify-center gap-2 rounded-2xl bg-berry px-5 text-[15px] font-semibold text-on-primary hover:bg-berry-dark"
            >
              <Navigation size={16} strokeWidth={2} />
              Itinéraire
            </a>
            {contact.address && (
              <button
                type="button"
                onClick={copy}
                aria-label="Copier l’adresse"
                className="pressable flex h-13 items-center justify-center gap-2 rounded-2xl px-4 text-[14px] font-semibold ring-[1.5px] ring-plum/60 hover:ring-plum"
              >
                <Copy size={16} strokeWidth={1.8} />
                Copier
              </button>
            )}
          </div>

          <ul className="mt-6 flex flex-wrap justify-center gap-x-5">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="inline-flex h-11 items-center text-[14.5px] font-semibold underline decoration-plum/35 underline-offset-4 hover:decoration-plum"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
