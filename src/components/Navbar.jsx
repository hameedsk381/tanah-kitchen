import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useSiteContent } from '../context/SiteContentContext'
import { getCdnUrl } from '../utils/cdn'

const navLinks = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Menu', path: '/menu' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Contact', path: '/contact' }
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const { contact } = useSiteContent()

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="tk-nav-shell">
      <a className="tk-skip-link" href="#main-content">Skip to content</a>
      <nav className="tk-nav" aria-label="Main navigation">
        <div className="tk-nav-inner">
          <Link to="/" className="tk-nav-logo" aria-label="Tanah Kitchen & Bar home">
            <img
              src={getCdnUrl('/assets/logos/logo-primary-horizontal-dark.png')}
              alt="Tanah Kitchen & Bar"
              fetchPriority="high"
            />
          </Link>

          <ul className="tk-nav-links">
            {navLinks.map((link) => (
              <li key={link.path}>
                <Link
                  to={link.path}
                  aria-current={location.pathname === link.path ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <Link to="/book" className="tk-button tk-button-primary tk-button-nav">
            Reserve a table
          </Link>

          <button
            type="button"
            className="tk-nav-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            className="tk-mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="tk-mobile-menu-links">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={closeMenu}
                  aria-current={location.pathname === link.path ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="tk-mobile-menu-actions">
              <Link to="/book" onClick={closeMenu} className="tk-button tk-button-primary">
                Reserve a table
              </Link>
              <a href={`tel:${contact.phone1.replace(/\s+/g, '')}`}>Call {contact.phone1}</a>
              <p>Vaishnavi Splendora, Gachibowli</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
