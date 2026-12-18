import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle } from 'lucide-react'
import { bookingDateToday, isBookingDate, isBookingPhone } from '../../shared/booking.js'
import { CorporatePackagesPreview } from '../components/CorporatePackagesSection'
import { useSiteContent } from '../context/SiteContentContext'
import { trackReservationSubmitted } from '../utils/tracking'

const DEFAULT_FORM = {
  name: '',
  email: '',
  phone: '',
  date: '',
  time: '',
  guests: '2 Guests',
  notes: '',
  seatingPreference: 'First Available'
}

const FIELD_ORDER = ['date', 'time', 'guests', 'name', 'phone', 'email', 'notes']
const FIELD_CLASS = 'min-h-12 w-full rounded-xl border border-control-border bg-white px-3 py-2.5 text-[#1E1B18] placeholder:text-text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E332E] aria-invalid:border-red-700'
const LABEL_CLASS = 'mb-1.5 block text-sm font-semibold text-[#5E332E]'

function fieldAttributes(name, error) {
  return {
    name,
    id: 'book-' + name,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? 'book-' + name + '-error' : undefined,
    className: FIELD_CLASS
  }
}

function FieldError({ name, message }) {
  return message ? <p id={'book-' + name + '-error'} className="mt-1 text-sm text-red-700">{message}</p> : null
}

export default function Book() {
  const { bookingTimeSlots: timeSlots } = useSiteContent()
  const [form, setForm] = useState(DEFAULT_FORM)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [errors, setErrors] = useState({})
  const fieldToFocus = useRef(null)

  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0)
  }, [])

  useLayoutEffect(() => {
    if (!fieldToFocus.current) return
    document.getElementById('book-' + fieldToFocus.current)?.focus()
    fieldToFocus.current = null
  }, [errors])

  const selectedTime = timeSlots.some(({ slot }) => slot === form.time) ? form.time : ''

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((previous) => ({ ...previous, [name]: value }))
    if (errors[name]) setErrors((previous) => ({ ...previous, [name]: undefined }))
  }

  const showFieldErrors = (fieldErrors) => {
    const firstField = FIELD_ORDER.find((name) => fieldErrors[name])
    if (!firstField) return false
    fieldToFocus.current = firstField
    setErrors(fieldErrors)
    return true
  }

  const validate = () => {
    const errs = {}
    if (!form.name.trim()) errs.name = 'Please enter your full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Please enter a valid email address.'
    if (!isBookingPhone(form.phone.trim())) errs.phone = 'Please enter a valid phone number.'
    if (!isBookingDate(form.date)) errs.date = 'Please choose a date.'
    if (!selectedTime) errs.time = 'Please select a preferred time.'
    if (!form.guests) errs.guests = 'Please select party size.'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    if (showFieldErrors(validate())) return
    setSubmitting(true)
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        if (data.fields && showFieldErrors(data.fields)) return
        throw new Error(data.error || 'Could not submit your reservation. Please try again.')
      }
      const data = await res.json().catch(() => ({}))
      trackReservationSubmitted({
        reservationId: data.id,
        source: 'book_page',
        guests: form.guests,
        date: form.date,
        time: form.time,
      })
      setSubmitted(true)
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex-grow pt-24 bg-[#FAF8F5] text-[#1E1B18]">

      {/* ── 1. Page Header (Spacious Luxury Banner) ── */}
      <section className="section-dark relative py-20 lg:py-28 text-center border-b border-[#E5E2DC]/15 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/Tanha Ambiance/Ambiance-25.webp"
            alt="Rooftop dining ambiance at Tanah Kitchen & Bar"
            className="w-full h-full object-cover filter brightness-[0.4] scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2A0E0C] via-[#5E332E]/50 to-[#2A0E0C]/70" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-6 space-y-4">
          <h1
            className="font-display font-extrabold text-[#E5E2DC] leading-tight"
            style={{ fontSize: 'clamp(2.4rem, 5vw, 4.2rem)' }}
          >
            Book a table at Tanah
          </h1>

          <p className="text-sm md:text-base font-light text-[#FAF8F5]/90 max-w-xl mx-auto font-body leading-relaxed">
            Request a table for lunch, drinks, or dinner in Gachibowli. Our team will confirm your booking separately.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <a
              href="#booking-form-card"
              className="wp-btn-pill min-h-12 bg-light-cream text-cherry-mahogany hover:bg-white"
            >
              Request a table
            </a>

            <Link
              to="/packages"
              className="inline-flex min-h-12 items-center px-3 text-sm font-semibold text-light-cream underline underline-offset-4 hover:text-white"
            >
              See corporate packages
            </Link>
          </div>
        </div>
      </section>

      {/* ── 2. Spacious Booking Form & Information Section ── */}
      <section id="booking-form-card" aria-labelledby="booking-form-heading" className="scroll-mt-24 py-10 sm:py-16 px-4 sm:px-8 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">

          <div className="min-w-0 lg:col-span-7 lg:col-start-6 lg:row-start-1">
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  id="table-booking-success"
                  key="success"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="p-6 sm:p-10 rounded-3xl bg-white text-center space-y-6 shadow-xl border border-[#5E332E]/15"
                >
                  <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                    <CheckCircle className="w-8 h-8" />
                  </div>
                  <h2 id="booking-form-heading" tabIndex={-1} ref={(heading) => heading?.focus()} className="font-display text-3xl font-bold text-[#5E332E]">
                    Table request received
                  </h2>
                  <p className="text-sm font-light text-[#1E1B18]/80 max-w-md mx-auto leading-relaxed font-body">
                    Thank you, <strong className="text-[#5E332E]">{form.name}</strong>. Your request for <strong className="text-[#5E332E]">{form.guests}</strong> on <strong className="text-[#5E332E]">{form.date}</strong> at <strong className="text-[#5E332E]">{form.time}</strong> is awaiting confirmation.
                  </p>
                  <p className="text-sm text-[#1E1B18]/80">
                    Our team will contact you to confirm your table.
                  </p>
                  <div className="pt-4">
                    <button
                      onClick={() => {
                        setSubmitted(false)
                        setForm(DEFAULT_FORM)
                        setErrors({})
                        setSubmitError('')
                      }}
                      className="wp-btn-pill bg-[#5E332E] text-[#E5E2DC] hover:bg-[#1E1B18] text-xs font-bold tracking-wider uppercase cursor-pointer"
                    >
                      Request another table
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={handleSubmit}
                  noValidate
                  className="p-5 sm:p-8 bg-white rounded-3xl space-y-6 shadow-sm text-left border border-[#5E332E]/15 text-[#1E1B18]"
                >
                  <div className="border-b border-[#5E332E]/15 pb-4">
                    <h2 id="booking-form-heading" className="font-display text-2xl sm:text-3xl text-cherry-mahogany">
                      Request a table
                    </h2>
                    <p className="mt-2 text-sm text-[#1E1B18]/80">
                      Our team will contact you to confirm your table. All times are in India Standard Time.
                    </p>
                  </div>

                  <fieldset className="min-w-0">
                    <legend className="mb-3 font-semibold text-cherry-mahogany">Visit details</legend>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="min-w-0">
                        <label htmlFor="book-date" className={LABEL_CLASS}>Date</label>
                        <input {...fieldAttributes('date', errors.date)} type="date" min={bookingDateToday()} value={form.date} onChange={handleChange} required />
                        <FieldError name="date" message={errors.date} />
                      </div>
                      <div className="min-w-0">
                        <label htmlFor="book-time" className={LABEL_CLASS}>Time</label>
                        <select {...fieldAttributes('time', errors.time)} value={selectedTime} onChange={handleChange} required>
                          <option value="" disabled>Choose a time</option>
                          {['Lunch', 'Dinner'].map((period) => (
                            <optgroup key={period} label={period}>
                              {timeSlots.filter((time) => time.period === period).map(({ slot }) => (
                                <option key={slot} value={slot}>{slot}</option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                        <FieldError name="time" message={errors.time} />
                      </div>
                      <div className="min-w-0">
                        <label htmlFor="book-guests" className={LABEL_CLASS}>Party size</label>
                        <select {...fieldAttributes('guests', errors.guests)} value={form.guests} onChange={handleChange} required>
                          {['1 Guest', '2 Guests', '3 Guests', '4 Guests', '5 Guests', '6 Guests', '7 Guests', '8 Guests', '9 Guests', '10+ Guests (Group/Event)'].map((guests) => (
                            <option key={guests} value={guests}>{guests}</option>
                          ))}
                        </select>
                        <FieldError name="guests" message={errors.guests} />
                      </div>
                    </div>
                  </fieldset>

                  <fieldset className="min-w-0">
                    <legend className="mb-3 font-semibold text-cherry-mahogany">Contact details</legend>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="book-name" className={LABEL_CLASS}>Full name</label>
                        <input {...fieldAttributes('name', errors.name)} type="text" autoComplete="name" value={form.name} onChange={handleChange} required />
                        <FieldError name="name" message={errors.name} />
                      </div>
                      <div>
                        <label htmlFor="book-phone" className={LABEL_CLASS}>Phone number</label>
                        <input {...fieldAttributes('phone', errors.phone)} type="tel" autoComplete="tel" value={form.phone} onChange={handleChange} required />
                        <FieldError name="phone" message={errors.phone} />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="book-email" className={LABEL_CLASS}>Email address</label>
                        <input {...fieldAttributes('email', errors.email)} type="email" autoComplete="email" value={form.email} onChange={handleChange} required />
                        <FieldError name="email" message={errors.email} />
                      </div>
                    </div>
                  </fieldset>

                  <fieldset className="min-w-0">
                    <legend className="mb-3 font-semibold text-cherry-mahogany">Seating preference <span className="text-sm font-normal text-[#1E1B18]/70">(optional)</span></legend>
                    <div className="flex flex-wrap gap-2">
                      {['First Available', 'Rooftop Open-Air', 'Indoor Dining'].map((preference) => (
                        <label key={preference} className="cursor-pointer">
                          <input type="radio" name="seatingPreference" value={preference} checked={form.seatingPreference === preference} onChange={handleChange} className="peer sr-only" />
                          <span className="inline-flex min-h-11 items-center rounded-xl border border-control-border px-3 py-2 text-sm text-cherry-mahogany hover:bg-cream peer-checked:border-cherry-mahogany peer-checked:bg-cherry-mahogany peer-checked:text-light-cream peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cherry-mahogany">
                            {preference}
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <div>
                    <label htmlFor="book-notes" className={LABEL_CLASS}>Notes <span className="font-normal text-[#1E1B18]/70">(optional)</span></label>
                    <textarea {...fieldAttributes('notes', errors.notes)} value={form.notes} onChange={handleChange} rows={2} maxLength={500} placeholder="Dietary needs or special requests" />
                    <FieldError name="notes" message={errors.notes} />
                  </div>

                  {submitError && (
                    <p role="alert" className="text-xs text-red-600 font-body">{submitError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="wp-btn-pill bg-[#5E332E] text-[#E5E2DC] hover:bg-[#1E1B18] hover:text-white shadow-lg w-full py-4 text-xs font-extrabold tracking-widest uppercase cursor-pointer transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Sending request…' : 'Request a table'}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          <aside aria-label="Venue and contact details" className="lg:col-span-5 lg:col-start-1 lg:row-start-1 text-left">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#5E332E]/15 shadow-sm space-y-6">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#5E332E] block mb-1">
                  SANCTUARY LOCATION
                </span>
                  <h2 className="font-display font-bold text-2xl text-[#5E332E]">
                  Tanah Kitchen &amp; Bar
                  </h2>
                <p className="text-xs text-[#1E1B18]/75 mt-1.5 leading-relaxed">
                  5th Floor, Opp. Meenakshi Bamboos Road, Near AIG Hospital, P Janardhan Reddy Nagar, Gachibowli, Hyderabad – 500032.
                </p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#5E332E]/10 text-xs">
                <div className="flex items-center justify-between py-1">
                  <span className="text-[#1E1B18]/70 font-semibold">Fri &amp; Sat</span>
                  <span className="font-bold text-[#5E332E]">12:00 PM – 12:00 AM</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-[#1E1B18]/70 font-semibold">Sun – Thu</span>
                  <span className="font-bold text-[#5E332E]">12:00 PM – 11:00 PM</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-[#1E1B18]/70 font-semibold">Valet Parking</span>
                  <span className="font-bold text-emerald-700">Complimentary</span>
                </div>
                <div className="flex items-center justify-between gap-2 flex-wrap py-1">
                  <span className="text-[#1E1B18]/70 font-semibold">Reservations</span>
                  <a href="mailto:reservations@tanahkitchen.com" className="font-bold text-[#5E332E] hover:underline">
                    reservations@tanahkitchen.com
                  </a>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-[#1E1B18]/70 font-semibold">Direct Desk</span>
                  <a href="tel:+918977730291" className="font-bold text-[#5E332E] hover:underline">
                    +91 89777 30291
                  </a>
                </div>
              </div>

              {/* Photo Card */}
              <div className="rounded-2xl overflow-hidden aspect-[16/10] border border-[#5E332E]/15 shadow-sm">
                <img
                  src="/assets/Tanha Ambiance/Ambiance-8.webp"
                  alt="Rooftop terrace seating at Tanah"
                  className="w-full h-full object-cover"
                />
              </div>

            </div>
          </aside>
        </div>
      </section>

      {/* ── 3. Corporate Packages Section (Distinct, Airy & Clean) ── */}
      <div className="border-t border-[#5E332E]/15 [&>section]:scroll-mt-24">
        <CorporatePackagesPreview />
      </div>
    </main>
  )
}
