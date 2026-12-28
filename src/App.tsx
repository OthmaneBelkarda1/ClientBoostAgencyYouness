import { useCallback, useState } from 'react'
import Hero from './components/Hero'
import CinemaSection from './components/CinemaSection'
import BriefSection from './components/BriefSection'
import LocationSection from './components/LocationSection'
import StickyContact from './components/StickyContact'
import ShareModal from './components/ShareModal'

/** NFC business card: hanging 3D logo and contact actions, film camera that builds itself, clapperboard brief, then the gold band with the address. */
export default function App() {
  const [shareOpen, setShareOpen] = useState(false)
  const openShare = useCallback(() => setShareOpen(true), [])
  const closeShare = useCallback(() => setShareOpen(false), [])

  return (
    <>
      <Hero onShare={openShare} />
      <main>
        <CinemaSection />
        <BriefSection />
        <LocationSection />
      </main>
      <StickyContact />
      <ShareModal open={shareOpen} onClose={closeShare} />
    </>
  )
}
