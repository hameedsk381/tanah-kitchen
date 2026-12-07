import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { normalizePagePath, PUBLIC_PAGES } from '../../shared/siteSeo.js'

export default function MetaPixelPageView() {
  const { pathname } = useLocation()

  useEffect(() => {
    // The shared HTML already tracks the first page load.
    if (window.tanahPixelPagePath === pathname || typeof window.fbq !== 'function') return
    window.tanahPixelPagePath = pathname
    if (Object.hasOwn(PUBLIC_PAGES, normalizePagePath(pathname))) {
      window.fbq('track', 'PageView')
    }
  }, [pathname])

  return null
}
