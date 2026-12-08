import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Send, ArrowUp } from 'lucide-react'
import { getCdnUrl } from '../utils/cdn'
import { useSiteContent } from '../context/SiteContentContext'
import { getChristmasLogo } from '../utils/christmasLogo'

const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

const footerLinks = [
  { label: 'Home', path: '/' },
  { label: 'Philosophy', path: '/about' },
  { label: 'Seasonal Menu', path: '/menu' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Book a Table', path: '/book' },
  { label: 'Corporate Packages', path: '/packages' },
  { label: 'Contact', path: '/contact' },
]

export default function Footer() {
  const { contact: contactData } = useSiteContent()
  const christmasLogo = getChristmasLogo('red')
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [emailError, setEmailError] = useState('')

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (!EMAIL_PATTERN.test(email.trim())) {
      setEmailError('Please enter a valid email address.')
      return
    }
    setSubscribed(true)
    setEmailError('')
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer
      id="footer"
      className="bg-[#4A2420] text-[#E5E2DC] relative overflow-hidden border-t border-[#E5E2DC]/20 pt-20 pb-12"
      aria-label="Site footer"
    >
      <div className="wp-container relative z-10">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-16 text-left">

          {/* Brand Column */}
          <div className="space-y-5">
            <Link to="/" className="flex items-center group">
              <img
                src={christmasLogo?.src ?? getCdnUrl('/assets/logos/logo-primary-horizontal-light.png')}
                alt="Tanah Kitchen & Bar"
                width={christmasLogo?.width ?? 241}
                height={christmasLogo?.height ?? 66}
                className={`${christmasLogo ? 'w-32 sm:w-36' : ''} h-auto max-w-full object-contain bg-transparent border-none shadow-none transition-transform duration-300 group-hover:scale-105`}
              />
            </Link>
            <p className="text-xs font-light leading-relaxed text-[#FAF8F5]/85 font-body">
              TANAH is not simply a restaurant—it is a gathering place where people reconnect with one another through food, drink, stories, and the comforting feeling of coming home.
            </p>
            <p className="text-[11px] font-light text-[#E5E2DC]/70 font-body">
              Built on the symbolism of birds, nests, and the earth — celebrating belonging, rest, and authentic hospitality. ESTD 2025.
            </p>
          </div>

          {/* Navigation Links */}
          <div>
            <h4 className="font-display text-base font-bold uppercase tracking-wider mb-5 text-[#E5E2DC]">
              Quick Links
            </h4>
            <ul className="flex flex-col gap-3 font-body">
              {footerLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.path}
                    className="text-xs text-[#FAF8F5]/80 hover:text-[#E5E2DC] transition-colors duration-200 flex items-center gap-2"
                  >
                    <span className="text-[#E5E2DC]/50 text-[10px]">✦</span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="font-display text-base font-bold uppercase tracking-wider mb-5 text-[#E5E2DC]">
              Tanah Gachibowli
            </h4>
            <ul className="flex flex-col gap-4 text-xs font-light text-[#FAF8F5]/85 font-body">
              <li className="leading-relaxed">
                📍 {contactData.address}
              </li>
              <li>
                <span className="text-[#E5E2DC] font-semibold">Reservations &amp; Hours:</span><br />
                <a href={`tel:${contactData.phone1.replace(/\s+/g, '')}`} className="hover:text-[#E5E2DC] transition-colors">
                  📞 {contactData.phone1}
                </a><br />
                <a href={`mailto:${contactData.email}`} className="hover:text-[#E5E2DC] transition-colors">
                  ✉️ {contactData.email}
                </a><br />
                <span className="text-[11px] text-[#FAF8F5]/70 mt-1 block">
                  {contactData.timings.weekends} | {contactData.timings.weekdays}
                </span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-display text-base font-bold uppercase tracking-wider mb-5 text-[#E5E2DC]">
              Chronicles
            </h4>
            <p className="text-xs font-light mb-4 leading-relaxed text-[#FAF8F5]/80 font-body">
              Subscribe to receive updates on rare seasonal menus, events, and table openings.
            </p>
            {subscribed ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs py-3.5 px-4 rounded-xl border border-[#E5E2DC]/30 bg-[#E5E2DC]/10 text-[#E5E2DC] font-semibold"
              >
                ✓ Welcome to the Tanah Chronicles.
              </motion.div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (emailError) setEmailError('')
                    }}
                    placeholder="E-mail Address"
                    aria-label="Email address for newsletter"
                    className="wp-form-input wp-form-input-dark min-w-0 flex-1 text-xs"
                    maxLength={120}
                  />
                  <button
                    type="submit"
                    className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors duration-300 bg-[#E5E2DC] text-[#5E332E] hover:bg-white cursor-pointer font-bold shadow-md"
                    aria-label="Subscribe"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                {emailError && (
                  <p className="text-xs text-[#E5E2DC] font-semibold" role="alert">
                    {emailError}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>

        {/* Separator */}
        <div className="w-full h-px mb-8 bg-white/10" />

        {/* Bottom */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 font-body">
          <p className="text-xs font-light text-[#FAF8F5]/60 text-center sm:text-left leading-relaxed">
            © {new Date().getFullYear()} Tanah Kitchen &amp; Bar. Brand owned and operated by Shambhavi Hospitality. All rights reserved.<br className="hidden sm:block" />
            Built by <a href="https://hamathopc.in" target="_blank" rel="noopener noreferrer" className="hover:text-[#E5E2DC] transition-colors">Hamath OPC Pvt Limited</a>.
          </p>
          <div className="flex gap-6 text-xs font-light text-[#FAF8F5]/60">
            <Link to="/privacy-policy" className="hover:text-[#E5E2DC] transition-colors">Privacy Policy</Link>
            <Link to="/terms-and-conditions" className="hover:text-[#E5E2DC] transition-colors">Terms of Use</Link>
          </div>
        </div>
      </div>

      {/* Scroll to Top */}
      <motion.button
        onClick={scrollToTop}
        className="fixed bottom-8 right-8 z-40 w-11 h-11 rounded-full flex items-center justify-center cursor-pointer bg-[#E5E2DC] text-[#5E332E] hover:bg-white shadow-2xl"
        whileHover={{ scale: 1.08, y: -2 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Scroll back to top"
      >
        <ArrowUp className="w-5 h-5 font-bold" />
      </motion.button>
    </footer>
  )
}
