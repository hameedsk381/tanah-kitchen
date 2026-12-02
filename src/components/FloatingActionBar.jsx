import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Calendar, MessageSquare, Phone } from 'lucide-react'
import { useSiteContent } from '../context/SiteContentContext'

export default function FloatingActionBar() {
  const { contact: contactData } = useSiteContent()
  const location = useLocation()
  const [isVisible, setIsVisible] = useState(false)

  // Show floating bar after scrolling 150px
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 150) {
        setIsVisible(true)
      } else {
        setIsVisible(false)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Do not show on the /book page if already booking
  const isBookPage = location.pathname === '/book'
  const isPackagesPage = /^\/packages\/?$/i.test(location.pathname)

  return (
    <AnimatePresence>
      {isVisible && !isPackagesPage && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 30 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 sm:bottom-6 sm:left-auto sm:right-24 sm:translate-x-0 z-40 flex items-center gap-2 p-1.5 rounded-full bg-[#1E1B18]/90 backdrop-blur-md border border-white/20 shadow-2xl"
        >
          {/* Reserve Table Button */}
          {!isBookPage && (
            <Link
              to="/book"
              className="flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full bg-light-cream px-4 text-sm font-semibold text-cherry-mahogany hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-cream"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book a table</span>
            </Link>
          )}

          {/* WhatsApp Direct Chat Button */}
          <a
            href={`https://wa.me/${contactData.whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent("Hi Tanah Kitchen, I would like to inquire about reservations.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#25D366] px-3 text-sm font-semibold text-[#102A18] hover:bg-[#36E078] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-cream"
            aria-label="Chat on WhatsApp"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>

          {/* Quick Call Button (Mobile) */}
          <a
            href={`tel:${contactData.phone1.replace(/\s+/g, '')}`}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-light-cream hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-cream"
            aria-label="Call Restaurant"
            title="Call Restaurant"
          >
            <Phone className="w-3.5 h-3.5" />
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
