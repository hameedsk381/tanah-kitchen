import { useEffect } from 'react'
import CorporatePackagesSection from '../components/CorporatePackagesSection'

export default function Packages() {
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0)
  }, [])

  return (
    <main className="flex-grow bg-brochure-red pt-[4.75rem] lg:pt-[8.75rem]">
      <CorporatePackagesSection />
    </main>
  )
}
