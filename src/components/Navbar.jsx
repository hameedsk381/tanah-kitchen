import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useSiteContent } from '../context/SiteContentContext'
import { getCdnUrl } from '../utils/cdn'
import { getChristmasLogo } from '../utils/christmasLogo'

const navLinks = [
  { label: 'Home', path: '/' },
  { label: 'Philosophy', path: '/about' },
  { label: 'Menu', path: '/menu' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Packages', path: '/packages' },
  { label: 'Contact', path: '/contact' },
]

export default function Navbar() {
  const { todayHours } = useSiteContent()
  const christmasLogo = getChristmasLogo('white')
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const toggleRef = useRef(null)
  const location = useLocation()
  const previousPath = useRef(location.pathname)
  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (previousPath.current === location.pathname) return
    previousPath.current = location.pathname
    const closeTimer = window.setTimeout(() => setMenuOpen(false), 0)
    return () => window.clearTimeout(closeTimer)
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const desktop = window.matchMedia('(min-width: 48rem)')
    const handleResize = () => {
      if (desktop.matches) setMenuOpen(false)
    }
    const handleEscape = (event) => {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      toggleRef.current?.focus()
    }
    desktop.addEventListener('change', handleResize)
    document.addEventListener('keydown', handleEscape)
    return () => {
      desktop.removeEventListener('change', handleResize)
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = previousOverflow
    }
  }, [menuOpen])

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300">
        {/* Top Announcement / Info Bar */}
        <div
          className={`hidden lg:block bg-cherry-mahogany-dark text-light-cream transition-all duration-300 text-[11px] font-medium tracking-wider ${scrolled ? 'h-0 opacity-0 overflow-hidden py-0' : 'py-2 border-b border-light-cream/15'}`}
        >
          <div className="max-w-7xl mx-auto px-8 flex justify-between items-center">
            <div className="flex items-center gap-6">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E5E2DC]" />
                Opp. Meenakshi Bamboo Road, Gachibowli, Hyderabad
              </span>
              <span>•</span>
              {todayHours && <span>Today: {todayHours}</span>}
            </div>
            <div className="flex items-center gap-6">
              <a href="tel:+918977730291" className="text-light-cream hover:text-white transition-colors">
                📞 +91 89777 30291
              </a>
              <span className="text-[#E5E2DC]/40">|</span>
              <span className="text-[#E5E2DC] font-semibold tracking-widest uppercase text-[10px]">
                Architectural Gastronomy
              </span>
            </div>
          </div>
        </div>

        {/* Main Sticky Navbar */}
        <nav
          className={`bg-cherry-mahogany text-light-cream border-b border-light-cream/20 transition-all duration-300 ${scrolled ? 'py-3.5 shadow-lg' : 'py-4 lg:py-5'}`}
          role="navigation"
          aria-label="Main navigation"
        >
          <div className="max-w-7xl px-6 sm:px-8 flex items-center justify-between mx-auto">
            {/* Logo */}
            <Link
              to="/"
              onClick={closeMenu}
              className="flex items-center group bg-transparent border-none p-0 outline-none transition-transform duration-300 hover:scale-[1.02]"
              aria-label="Tanah Kitchen & Bar Home"
            >
              <img
                src={christmasLogo?.src ?? getCdnUrl('/assets/logos/logo-primary-horizontal-light.png')}
                alt="Tanah Kitchen & Bar"
                width={christmasLogo?.width ?? 241}
                height={christmasLogo?.height ?? 66}
                fetchPriority="high"
                loading="eager"
                decoding="async"
                className={`${christmasLogo ? 'h-14 lg:h-16' : 'h-10 sm:h-12 md:h-14 lg:h-16'} w-auto object-contain bg-transparent border-none shadow-none transition-all duration-300 group-hover:brightness-110 flex-shrink-0 [image-rendering:auto]`}
              />
            </Link>

            {/* Desktop Links */}
            <ul className="hidden md:flex items-center gap-4 lg:gap-7">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path
                return (
                  <li key={link.label}>
                    <Link
                      to={link.path}
                      aria-current={isActive ? 'page' : undefined}
                      className="text-xs font-semibold tracking-[0.18em] uppercase text-light-cream hover:text-white transition-colors duration-200 relative py-1.5"
                    >
                      {link.label}
                      {isActive && (
                        <motion.span
                          layoutId="nav-underline"
                          className="absolute -bottom-1 left-0 right-0 h-[2px] bg-[#E5E2DC] rounded-full"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>

            {/* CTA Button (Desktop) */}
            <div className="hidden md:flex items-center gap-4">
              <Link
                to="/book"
                aria-current={location.pathname === '/book' ? 'page' : undefined}
                className="wp-btn-pill bg-[#E5E2DC] text-[#5E332E] hover:bg-white hover:text-[#5E332E] shadow-md text-xs font-bold px-6 py-2.5"
              >
                Book a Table
              </Link>
            </div>

            {/* Mobile Hamburger */}
            <button
              ref={toggleRef}
              className="md:hidden inline-flex size-11 items-center justify-center rounded-lg bg-white/5 border border-white/10 text-light-cream hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-cream transition-colors"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? 'mobile-navigation' : undefined}
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Menu Drawer (WordPress Luxury Styling) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            id="mobile-navigation"
            className="fixed inset-x-0 top-0 z-40 flex max-h-dvh flex-col overflow-y-auto pt-24 px-8 pb-8 gap-5 shadow-2xl border-b border-light-cream/20 bg-cherry-mahogany text-light-cream md:hidden"
            role="navigation"
            aria-label="Mobile navigation menu"
          >
            <div className="flex flex-col gap-2 text-center">
              {navLinks.map((link, i) => {
                const isActive = location.pathname === link.path
                return (
                  <motion.div
                    key={link.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.3 }}
                  >
                    <Link
                      to={link.path}
                      onClick={closeMenu}
                      aria-current={isActive ? 'page' : undefined}
                      className="font-display text-xl font-bold flex min-h-11 items-center justify-center py-2 text-light-cream hover:text-white transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-cream"
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                )
              })}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.3 }}
              className="flex flex-col items-center gap-3 pt-2"
            >
              <Link
                to="/book"
                onClick={closeMenu}
                aria-current={location.pathname === '/book' ? 'page' : undefined}
                className="wp-btn-pill bg-[#E5E2DC] text-[#5E332E] hover:bg-white text-center justify-center w-full max-w-xs py-3 text-xs font-bold shadow-lg"
              >
                Book a Table
              </Link>
              <a
                href="tel:+918977730291"
                className="inline-flex min-h-11 items-center text-xs text-light-cream font-semibold tracking-wider hover:underline"
              >
                📞 Call: +91 89777 30291
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu Backdrop */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/60 md:hidden backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  )
}
