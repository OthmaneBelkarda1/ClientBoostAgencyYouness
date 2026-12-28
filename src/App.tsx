import { useCallback, useState } from 'react'
import Hero from './components/Hero'
import BriefSection from './components/BriefSection'
import LocationSection from './components/LocationSection'
import StickyContact from './components/StickyContact'
import ShareModal from './components/ShareModal'

/** NFC business card: hanging 3D logo and contact actions, clapperboard brief, then the gold band with the address. */
export default function App() {
  const [shareOpen, setShareOpen] = useState(false)
  const openShare = useCallback(() => setShareOpen(true), [])
  const closeShare = useCallback(() => setShareOpen(false), [])

  return (
    <>
      <Hero onShare={openShare} />
      <main>
        <BriefSection />
        <LocationSection />
      </main>
      <StickyContact />
      <ShareModal open={shareOpen} onClose={closeShare} />
    </>
  )
}
