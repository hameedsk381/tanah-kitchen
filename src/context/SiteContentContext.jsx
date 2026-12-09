import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { DEFAULT_BOOKING_CONFIG, normalizeBookingConfig } from '../../shared/booking.js'
import { CORPORATE_PACKAGES_KEY, validateCorporatePackages } from '../../shared/corporatePackages.js'
import { corporatePackagesData } from '../data/corporatePackages.js'
import defaultContact from '../data/contact.json'

const SiteContentContext = createContext(null)

function normalizeContact(content) {
  const phoneNumbers = Array.isArray(content?.phoneNumbers) ? content.phoneNumbers : []
  return {
    ...defaultContact,
    ...content,
    mapUrl: defaultContact.mapUrl,
    googleMapsSearchUrl: defaultContact.googleMapsSearchUrl,
    directionsUrl: defaultContact.directionsUrl,
    coordinates: defaultContact.coordinates,
    phone1: content?.phone1 || phoneNumbers[0] || defaultContact.phone1,
    phone2: content?.phone2 || phoneNumbers[1] || defaultContact.phone2,
    timings: {
      ...defaultContact.timings,
      ...(content?.timings || {})
    }
  }
}

export function SiteContentProvider({ children }) {
  const [contact, setContact] = useState(defaultContact)
  const [bookingConfig, setBookingConfig] = useState(DEFAULT_BOOKING_CONFIG)
  const [corporatePackages, setCorporatePackages] = useState(corporatePackagesData)

  useEffect(() => {
    let active = true

    Promise.allSettled([
      fetch('/api/content/contact').then((res) => res.ok ? res.json() : {}),
      fetch('/api/content/booking-config').then((res) => res.ok ? res.json() : {})
    ]).then(([contactResult, bookingResult]) => {
      if (!active) return
      if (contactResult.status === 'fulfilled') {
        setContact(normalizeContact(contactResult.value))
      }
      if (bookingResult.status === 'fulfilled') {
        setBookingConfig(normalizeBookingConfig(bookingResult.value))
      }
    })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetch(`/api/content/${CORPORATE_PACKAGES_KEY}`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((content) => {
        if (!controller.signal.aborted && !validateCorporatePackages(content)) {
          setCorporatePackages((current) => current === corporatePackagesData ? content : current)
        }
      })
      .catch(() => { /* Keep brochure defaults while the CMS is unavailable. */ })
    return () => controller.abort()
  }, [])

  const bookingTimeSlots = useMemo(() => [
    ...bookingConfig.lunchSlots.map((slot) => ({ slot, period: 'Lunch' })),
    ...bookingConfig.dinnerSlots.map((slot) => ({ slot, period: 'Dinner' }))
  ], [bookingConfig])

  const day = new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'Asia/Kolkata' }).format(new Date())
  const schedule = day === 'Fri' || day === 'Sat' ? contact.timings.weekends : contact.timings.weekdays
  const todayHours = typeof schedule === 'string' ? schedule.replace(/^[^:]+: /, '') : ''

  const value = useMemo(() => ({
    contact,
    bookingConfig,
    bookingTimeSlots,
    todayHours,
    corporatePackages,
    setCorporatePackages
  }), [contact, bookingConfig, bookingTimeSlots, todayHours, corporatePackages])

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>
}

// This module intentionally co-locates the provider and its matching hook.
// eslint-disable-next-line react-refresh/only-export-components
export function useSiteContent() {
  const context = useContext(SiteContentContext)
  if (!context) throw new Error('useSiteContent must be used within a SiteContentProvider')
  return context
}
