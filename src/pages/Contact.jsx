import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Phone, MessageSquare, Mail, Clock, CheckCircle } from 'lucide-react'
import { useSiteContent } from '../context/SiteContentContext'
import { CONTACT_FAQ } from '../../shared/siteSeo.js'

export default function Contact() {
  const { contact: contactData } = useSiteContent()
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Inquiry',
    message: ''
  })
  const [submitted, setSubmitted] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: undefined })
    }
  }

  const validate = () => {
    const errs = {}
    if (!form.name.trim()) errs.name = 'Please enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Please enter a valid email.'
    if (!form.phone.trim()) errs.phone = 'Please enter your phone number.'
    if (!form.message.trim()) errs.message = 'Please enter your message details.'
    return errs
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    console.log('Form Submitted (Console Track Only):', form)
    setSubmitted(true)
  }

  return (
    <main className="flex-grow pt-24 overflow-hidden bg-[#FAF8F5] text-[#1E1B18]">

      <section className="bg-[#FAF8F5] pb-12 pt-8 lg:pb-16 lg:pt-20">
        <div className="wp-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

            {/* Left Column: Info Coordinates in WordPress Cards */}
            <div className="lg:col-span-5 space-y-6 text-left">
              <div>
                <h1 className="font-display text-3xl font-bold text-cherry-mahogany md:text-5xl">
                  Visit Tanah Kitchen &amp; Bar
                </h1>
              </div>

              <div className="space-y-3.5">
                <div className="wp-card p-5 flex gap-4 items-start">
                  <div className="p-2.5 rounded-xl bg-[#5E332E]/10 text-[#5E332E] flex-shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-display text-base font-bold text-[#5E332E] mb-1">Address</h4>
                    <p className="whitespace-pre-line text-sm text-[#1E1B18]/80 font-body leading-relaxed">
                      {contactData.address}
                    </p>
                    <p className="mt-2 text-sm">Valet parking available</p>
                    <a className="mt-2 inline-flex min-h-11 items-center font-semibold text-cherry-mahogany underline underline-offset-4" href={contactData.directionsUrl} target="_blank" rel="noopener noreferrer">
                      Get directions
                    </a>
                  </div>
                </div>

                <div className="wp-card p-5 flex gap-4 items-start">
                  <div className="p-2.5 rounded-xl bg-[#5E332E]/10 text-[#5E332E] flex-shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-display text-base font-bold text-[#5E332E] mb-1">Reservations &amp; Inquiries</h4>
                    <p className="text-xs text-[#1E1B18]/80 font-body">{contactData.phone1}</p>
                  </div>
                </div>

                <div className="wp-card p-5 flex gap-4 items-start">
                  <div className="p-2.5 rounded-xl bg-[#5E332E]/10 text-[#5E332E] flex-shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-display text-base font-bold text-[#5E332E] mb-1">E-Mail</h4>
                    <p className="text-xs text-[#1E1B18]/80 font-body">{contactData.email}</p>
                  </div>
                </div>

                <div className="wp-card p-5 flex gap-4 items-start">
                  <div className="p-2.5 rounded-xl bg-[#5E332E]/10 text-[#5E332E] flex-shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-display text-base font-bold text-[#5E332E] mb-1">Opening Hours</h4>
                    <p className="text-xs text-[#1E1B18]/80 font-body font-medium">{contactData.timings.weekdays}</p>
                    <p className="text-xs text-[#1E1B18]/80 font-body font-medium">{contactData.timings.weekends}</p>
                    <p className="text-[11px] text-[#5E332E] font-semibold mt-1">✦ {contactData.timings.note}</p>
                  </div>
                </div>
              </div>

              {/* Action shortcuts */}
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={`tel:${contactData.phone1.replace(/\s+/g, '')}`}
                  className="wp-btn-pill bg-[#5E332E] text-[#E5E2DC] hover:bg-[#1E1B18] text-xs font-bold"
                >
                  <Phone className="w-4 h-4" />
                  Call Now
                </a>
                <a
                  href={`https://wa.me/${contactData.whatsappNumber.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wp-btn-pill bg-[#25D366] text-[#102A18] hover:bg-[#36E078] text-xs font-bold shadow-md"
                >
                  <MessageSquare className="w-4 h-4" />
                  WhatsApp Us
                </a>
              </div>
            </div>

            {/* Right Column: Contact form */}
            <div className="lg:col-span-7">
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-10 bg-white rounded-3xl text-center space-y-6 shadow-xl border border-[#5E332E]/10"
                >
                  <CheckCircle className="w-16 h-16 text-[#5E332E] mx-auto" />
                  <h3 className="font-display text-3xl font-bold text-[#5E332E]">
                    Inquiry Received
                  </h3>
                  <p className="text-sm font-light text-[#1E1B18]/80 leading-relaxed font-body max-w-md mx-auto">
                    Thank you for contacting Tanah Kitchen & Bar. Our hospitality desk will get in touch with you at <span className="font-semibold text-[#5E332E]">{form.email}</span> shortly.
                  </p>
                  <button
                    onClick={() => { setSubmitted(false); setForm({ name: '', email: '', phone: '', subject: 'General Inquiry', message: '' }) }}
                    className="wp-btn-pill bg-[#5E332E] text-[#E5E2DC] hover:bg-[#1E1B18] text-xs font-bold"
                  >
                    Send Another Message
                  </button>
                </motion.div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="p-8 md:p-12 bg-white rounded-3xl space-y-5 shadow-xl text-left border border-[#5E332E]/10 text-[#1E1B18]"
                >
                  <div>
                    <span className="wp-badge wp-badge-maroon mb-2">
                      MESSAGE US
                    </span>
                    <h3 className="font-display text-2xl md:text-3xl font-bold text-[#5E332E]">
                      Send an Inquiry
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-name" className="text-xs font-bold tracking-wider uppercase text-[#5E332E] block mb-1.5">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        name="name" id="contact-name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="e.g. John Doe"
                        className="wp-form-input text-sm"
                      />
                      {errors.name && <span className="text-xs text-red-600 block mt-1 font-medium">{errors.name}</span>}
                    </div>

                    <div>
                      <label htmlFor="contact-phone" className="text-xs font-bold tracking-wider uppercase text-[#5E332E] block mb-1.5">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        name="phone" id="contact-phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="e.g. 89777 30291"
                        className="wp-form-input text-sm"
                      />
                      {errors.phone && <span className="text-xs text-red-600 block mt-1 font-medium">{errors.phone}</span>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="text-xs font-bold tracking-wider uppercase text-[#5E332E] block mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email" id="contact-email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@domain.com"
                      className="wp-form-input text-sm"
                    />
                    {errors.email && <span className="text-xs text-red-600 block mt-1 font-medium">{errors.email}</span>}
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="text-xs font-bold tracking-wider uppercase text-[#5E332E] block mb-1.5">
                      Message / Inquiry Details *
                    </label>
                    <textarea
                      name="message" id="contact-message"
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Tell us what you would like to ask..."
                      rows={4}
                      className="wp-form-input text-sm resize-none"
                    />
                    {errors.message && <span className="text-xs text-red-600 block mt-1 font-medium">{errors.message}</span>}
                  </div>

                  <button
                    type="submit"
                    className="wp-btn-pill bg-[#5E332E] text-[#E5E2DC] hover:bg-[#1E1B18] hover:text-white shadow-lg w-full py-4 text-xs font-bold tracking-widest mt-2"
                  >
                    Send Message
                  </button>
                </form>
              )}
            </div>

          </div>
        </div>
      </section>

      <section className="wp-section bg-white border-t border-[#5E332E]/15">
        <div className="wp-container max-w-3xl">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-[#5E332E] mb-6 text-center">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {CONTACT_FAQ.map(({ question, answer }) => (
              <details key={question} className="wp-card p-5 group">
                <summary className="cursor-pointer font-semibold text-[#1E1B18] font-body">{question}</summary>
                <p className="mt-3 text-sm font-light text-[#1E1B18]/80 leading-relaxed font-body">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. Embedded Google Map ── */}
      <section className="w-full relative leading-none border-t border-[#5E332E]/15">
        <iframe
          title="Tanah Kitchen & Bar Google Map Location"
          src={contactData.mapUrl}
          width="100%"
          height="450"
          style={{ border: 0, filter: 'contrast(1.05) brightness(0.95)' }}
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </section>

    </main>
  )
}
