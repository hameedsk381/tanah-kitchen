import { useEffect, useState } from 'react'
import { Phone } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useSiteContent } from '../context/SiteContentContext'

export default function FloatingActionBar() {
  const [visible, setVisible] = useState(false)
  const location = useLocation()
  const { contact } = useSiteContent()

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.72)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (location.pathname === '/book' || !visible) return null

  return (
    <nav className="tk-actionbar" aria-label="Quick actions">
      <Link to="/book" className="tk-button tk-button-primary">Reserve a table</Link>
      <a
        href={`tel:${contact.phone1.replace(/\s+/g, '')}`}
        className="tk-actionbar-call"
        aria-label="Call Tanah Kitchen & Bar"
      >
        <Phone aria-hidden="true" />
      </a>
    </nav>
  )
}
