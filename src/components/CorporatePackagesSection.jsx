import { useState } from 'react'
import { motion } from 'framer-motion'
import { Clock, ShieldAlert, Phone, Mail, Beer, Coffee, Utensils } from 'lucide-react'
import { useSiteContent } from '../context/SiteContentContext'
import { Link } from 'react-router-dom'

const formatPrice = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
})

const primaryAction = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brochure-red px-4 py-2 text-center text-sm font-semibold text-brochure-cream hover:bg-brochure-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brochure-red'

function proposalEmail(email, packageName) {
  const subject = packageName ? `Tanah corporate proposal: ${packageName}` : 'Tanah corporate event inquiry'
  const body = [
    'Hello Tanah team,',
    '',
    packageName ? `Please send me a proposal for ${packageName}.` : 'Please help me plan a corporate event.',
    '',
    'Company:',
    'Preferred date:',
    'Number of guests:',
    'Other requirements:'
  ].join('\r\n')

  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export function CorporatePackagesPreview() {
  const { corporatePackages: { title, terms } } = useSiteContent()

  return (
    <section id="corporate-packages" aria-labelledby="corporate-preview-heading" className="scroll-mt-28 bg-brochure-cream text-brochure-ink">
      <div className="mx-auto grid max-w-7xl items-center gap-6 px-6 py-9 sm:px-8 md:grid-cols-[1fr_1fr] md:py-12">
        <div>
          <h2 id="corporate-preview-heading" className="font-display text-2xl font-bold leading-tight sm:text-4xl">{title}</h2>
          <p className="mt-3 text-base">{terms.minimumGuarantee}</p>
          <Link to="/packages" className={`mt-5 ${primaryAction}`}>Explore corporate packages</Link>
        </div>
        <img src="/assets/corporate-dining.webp" alt="A selection of Tanah dishes on the table" width="960" height="840" loading="lazy" decoding="async" className="h-40 w-full object-cover sm:h-52" />
      </div>
    </section>
  )
}

export default function CorporatePackagesSection() {
  const [activeTab, setActiveTab] = useState('packages') // 'packages' | 'comparison' | 'pool' | 'terms'
  const [selectedPoolCategory, setSelectedPoolCategory] = useState('vegStarters')

  const { corporatePackages } = useSiteContent()
  const { title, tagline, packages, comparisonTable, menuPool, terms, contact } = corporatePackages
  const packagesById = new Map(packages.map((pkg) => [pkg.id, pkg]))

  return (
    <section id="corporate-packages" aria-labelledby="corporate-packages-heading" className="bg-[#FBF6EE] text-brochure-ink">
      <div className="bg-brochure-red text-brochure-cream">
        <div className="mx-auto grid max-w-7xl items-center gap-7 px-6 py-10 sm:px-8 md:grid-cols-[0.9fr_1.1fr] md:gap-10 md:py-14 lg:gap-14">
          <div>
            <p className="text-sm font-semibold text-brochure-copper">{terms.minimumGuarantee}</p>
            <h1 id="corporate-packages-heading" className="mt-3 max-w-xl text-balance font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">{title}</h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-brochure-cream/90">{tagline}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#package-options" className="inline-flex min-h-11 items-center rounded-lg bg-brochure-cream px-4 py-2 text-sm font-semibold text-brochure-ink hover:bg-white">
                View packages &amp; prices
              </a>
              <a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-brochure-cream/50 px-4 py-2 text-sm font-semibold hover:bg-white/10">
                <Phone size={16} aria-hidden="true" /> Call the events team
              </a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-4">
            <img src="/assets/corporate-dining.webp" alt="A selection of Tanah dishes on the table" width="960" height="840" loading="lazy" decoding="async" className="aspect-[4/5] w-full object-cover" />
            <img src="/assets/corporate-cocktail.webp" alt="A Tanah cocktail being garnished at the bar" width="960" height="840" loading="lazy" decoding="async" className="aspect-[4/5] w-full object-cover" />
          </div>
        </div>
      </div>

      <div id="package-options" className="mx-auto max-w-7xl scroll-mt-28 space-y-7 px-6 py-8 sm:px-8 md:space-y-9 md:py-11">
        <div role="group" aria-label="Corporate package information" className="flex flex-wrap gap-2 border-b border-brochure-red/20 pb-5">
          {[
            { id: 'packages', label: 'Packages' },
            { id: 'comparison', label: 'Compare' },
            { id: 'pool', label: 'Menu options' },
            { id: 'terms', label: 'Terms & serving times' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brochure-red ${activeTab === tab.id ? 'border-brochure-red bg-brochure-red text-brochure-cream' : 'border-brochure-red/25 bg-transparent text-brochure-ink hover:bg-brochure-red/5'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: 4 TIERED PACKAGES */}
        {activeTab === 'packages' && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {packages.map((pkg) => (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="flex h-full flex-col overflow-hidden rounded-xl border border-brochure-red/20 bg-white"
              >
                <div className="min-h-32 bg-brochure-red px-5 py-5 text-brochure-cream">
                  <h3 className="font-display text-xl font-bold leading-tight">{pkg.name}</h3>
                  <p className="mt-2 text-brochure-copper">
                    <span className="text-2xl font-bold tabular-nums">{formatPrice.format(pkg.price)}</span>
                    <span className="ml-1.5 text-sm">+ taxes</span>
                  </p>
                </div>

                <div className="flex-1 space-y-4 p-5">
                  {/* Food Inclusions */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold tracking-widest uppercase text-[#5E332E] flex items-center gap-1.5">
                      <Utensils className="w-3 h-3 text-[#5E332E]" />
                      Food Courses
                    </span>
                    <ul className="space-y-1.5 text-sm text-brochure-ink">
                      {pkg.food.map((f, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2">
                          <span className="text-brochure-red font-bold">·</span>
                          <span className="leading-snug">{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Beverages & Alcohol */}
                  <div className="space-y-2 pt-2 border-t border-[#5E332E]/10">
                    <span className="text-[10px] font-bold tracking-widest uppercase text-[#5E332E] flex items-center gap-1.5">
                      {pkg.alcoholList.length > 0 ? (
                        <Beer className="w-3 h-3 text-[#5E332E]" />
                      ) : (
                        <Coffee className="w-3 h-3 text-[#5E332E]" />
                      )}
                      Beverages & Bar
                    </span>
                    <ul className="space-y-1 text-sm text-brochure-ink">
                      {pkg.beverages.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2">
                          <span className="text-[#5E332E] font-bold">✦</span>
                          <span className="leading-snug">{b}</span>
                        </li>
                      ))}
                    </ul>

                    {pkg.alcoholList.length > 0 && (
                      <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#5E332E]/10 mt-2 space-y-1">
                        <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#5E332E] block">
                          Included Brands:
                        </span>
                        <p className="text-[11px] text-[#1E1B18]/85 leading-snug">
                          {pkg.alcoholList.join(' • ')}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-5 pb-5 pt-1">
                  <a
                    href={proposalEmail(contact.email, pkg.name)}
                    aria-label={`Email for a proposal for ${pkg.name}`}
                    className={`w-full ${primaryAction}`}
                  >
                    <Mail size={16} aria-hidden="true" /> Email for a proposal
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* TAB 2: PACKAGE COMPARISON MATRIX */}
        {activeTab === 'comparison' && (
          <div className="min-w-0">
            <p className="mb-2 text-sm md:hidden">Scroll sideways to compare all details.</p>
            <div role="region" aria-label="Package comparison table" tabIndex={0} className="overflow-x-auto rounded-xl border border-brochure-red/20 bg-white p-4 sm:p-6">
              <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[780px]">
                <thead>
                  <tr className="border-b-2 border-[#5E332E]/20 bg-[#FAF8F5]">
                    <th className="p-3.5 font-display font-bold text-[#5E332E] uppercase">Package</th>
                    <th className="p-3.5 font-semibold text-[#1E1B18] uppercase">Price</th>
                    <th className="p-3.5 font-semibold text-[#1E1B18] uppercase">Veg Starters</th>
                    <th className="p-3.5 font-semibold text-[#1E1B18] uppercase">Non-Veg Starters</th>
                    <th className="p-3.5 font-semibold text-[#1E1B18] uppercase">Veg Mains</th>
                    <th className="p-3.5 font-semibold text-[#1E1B18] uppercase">Non-Veg Mains</th>
                    <th className="p-3.5 font-semibold text-[#1E1B18] uppercase">Desserts</th>
                    <th className="p-3.5 font-display font-bold text-[#5E332E] uppercase">Alcohol / Bar</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonTable.map((row) => (
                    <tr key={row.id} className="border-b border-[#5E332E]/10 hover:bg-[#FAF8F5]/50 transition-colors">
                      <td className="p-3.5 font-display font-bold text-[#5E332E] text-base">{packagesById.get(row.id).name}</td>
                      <td className="p-3.5 font-bold text-[#5E332E]">{formatPrice.format(packagesById.get(row.id).price)} + taxes</td>
                      <td className="p-3.5 font-bold text-emerald-700">{row.vegStarters}</td>
                      <td className="p-3.5 font-bold text-rose-700">{row.nonVegStarters}</td>
                      <td className="p-3.5 font-bold text-emerald-700">{row.vegMains}</td>
                      <td className="p-3.5 font-bold text-rose-700">{row.nonVegMains}</td>
                      <td className="p-3.5 font-bold text-[#5E332E]">{row.desserts}</td>
                      <td className="p-3.5 text-xs text-[#1E1B18] font-medium">{row.alcohol}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-[11px] text-[#1E1B18]/70 mt-4">
                {terms.minimumGuarantee}
              </p>
            </div>
          </div>
        )}

        {/* TAB 3: MENU POOL DATASET */}
        {activeTab === 'pool' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#5E332E]/15 shadow-sm space-y-6">
            <div>
              <h3 className="font-display font-bold text-xl text-[#5E332E]">
                Corporate Menu Selection Pool
              </h3>
              <p className="text-xs text-[#1E1B18]/70 mt-0.5">
                Choose dishes for your package from the options below.
              </p>
            </div>

            {/* Sub category tabs */}
            <div className="flex flex-wrap gap-2 border-b border-[#5E332E]/10 pb-4">
              {[
                { id: 'vegStarters', label: `Vegetarian Starters (${menuPool.vegStarters.length})` },
                { id: 'nonVegStarters', label: `Non-Veg Starters (${menuPool.nonVegStarters.length})` },
                { id: 'vegMains', label: `Veg Mains & Rice` },
                { id: 'nonVegMains', label: `Non-Veg Mains & Biryanis` },
                { id: 'desserts', label: `Desserts (${menuPool.desserts.length})` }
              ].map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => setSelectedPoolCategory(sub.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wide transition-all cursor-pointer ${ selectedPoolCategory === sub.id ? 'bg-[#5E332E] text-[#E5E2DC] shadow-sm' : 'bg-[#FAF8F5] text-[#1E1B18] hover:bg-[#5E332E]/10' }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {/* Pool Items Grid */}
            <div className="min-h-[220px]">
              {selectedPoolCategory === 'vegStarters' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {menuPool.vegStarters.map((dish, i) => (
                    <div key={i} className="p-3 rounded-xl bg-[#FAF8F5] border border-[#5E332E]/10 text-xs font-medium text-[#1E1B18] flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-600 flex-shrink-0" />
                      <span>{dish}</span>
                    </div>
                  ))}
                </div>
              )}

              {selectedPoolCategory === 'nonVegStarters' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {menuPool.nonVegStarters.map((dish, i) => (
                    <div key={i} className="p-3 rounded-xl bg-[#FAF8F5] border border-[#5E332E]/10 text-xs font-medium text-[#1E1B18] flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-rose-700 flex-shrink-0" />
                      <span>{dish}</span>
                    </div>
                  ))}
                </div>
              )}

              {selectedPoolCategory === 'vegMains' && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#5E332E] mb-2">Curries</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                      {menuPool.vegMainCourse.curries.map((c, i) => (
                        <div key={i} className="p-3 rounded-xl bg-[#FAF8F5] text-xs font-medium text-[#1E1B18]">
                          🍲 {c}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#5E332E] mb-2">Rice & Noodles</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                      {menuPool.vegMainCourse.riceAndNoodles.map((r, i) => (
                        <div key={i} className="p-3 rounded-xl bg-[#FAF8F5] text-xs font-medium text-[#1E1B18]">
                          🍚 {r}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {selectedPoolCategory === 'nonVegMains' && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#5E332E] mb-2">Non-Veg Curries</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                      {menuPool.nonVegMainCourse.curries.map((c, i) => (
                        <div key={i} className="p-3 rounded-xl bg-[#FAF8F5] text-xs font-medium text-[#1E1B18]">
                          🍗 {c}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#5E332E] mb-2">Biryanis & Pulaos</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                      {menuPool.nonVegMainCourse.riceAndNoodles.map((r, i) => (
                        <div key={i} className="p-3 rounded-xl bg-[#FAF8F5] text-xs font-medium text-[#1E1B18]">
                          🥘 {r}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {selectedPoolCategory === 'desserts' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {menuPool.desserts.map((d, i) => (
                    <div key={i} className="p-4 rounded-xl bg-[#FAF8F5] border border-[#5E332E]/10 text-xs font-bold text-[#5E332E] flex items-center gap-2">
                      <span>🍨 {d}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: TERMS & SERVING TIMINGS */}
        {activeTab === 'terms' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-[#5E332E]/15 shadow-sm space-y-4">
              <h3 className="font-display font-bold text-xl text-[#5E332E] flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#5E332E]" />
                <span>Serving Timings</span>
              </h3>
              <div className="space-y-3">
                {terms.servingTimings.map((t, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF8F5] border border-[#5E332E]/10">
                    <span className="font-bold text-xs text-[#5E332E]">{t.item}</span>
                    <span className="px-3 py-1 rounded-full bg-[#5E332E] text-[#E5E2DC] font-mono text-xs font-bold">
                      {t.duration}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#5E332E] mb-2">
                  Alcohol & Beverage Guidelines
                </h4>
                <ul className="space-y-1.5 text-xs text-[#1E1B18]/85">
                  {terms.alcoholRules.map((rule, rIdx) => (
                    <li key={rIdx} className="flex items-start gap-2">
                      <span className="text-[#5E332E] font-bold">•</span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="md:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-[#5E332E]/15 shadow-sm space-y-4">
              <h3 className="font-display font-bold text-xl text-[#5E332E] flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-[#5E332E]" />
                <span>Booking Terms & Guarantees</span>
              </h3>

              <div className="space-y-3 text-xs text-[#1E1B18]/90 leading-relaxed">
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
                  <span className="font-bold text-amber-900 block mb-0.5">Minimum Guarantee:</span>
                  <span className="text-amber-800">{terms.minimumGuarantee}</span>
                </div>

                <div>
                  <span className="font-bold text-[#5E332E] block mb-1">Payment Schedule:</span>
                  <ul className="space-y-1 pl-3">
                    {terms.payment.map((p, pIdx) => (
                      <li key={pIdx} className="list-disc">{p}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <span className="font-bold text-[#5E332E] block mb-0.5">Cancellation Policy:</span>
                  <p>{terms.cancellation}</p>
                </div>

                <div>
                  <span className="font-bold text-[#5E332E] block mb-0.5">Additional Billing & Taxes:</span>
                  <ul className="space-y-1 pl-3">
                    {terms.billing.map((b, bIdx) => (
                      <li key={bIdx} className="list-disc">{b}</li>
                    ))}
                    <li className="list-disc">{terms.taxes}</li>
                    <li className="list-disc">{terms.damages}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
        <section aria-labelledby="corporate-inquiry-heading" className="border-t border-brochure-red/20 pt-7">
          <h2 id="corporate-inquiry-heading" className="font-display text-2xl font-bold">Planning a team event?</h2>
          <p className="mt-2 max-w-xl text-sm">Share your preferred date, guest count, and any special requirements with our events team.</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <a href={proposalEmail(contact.email)} className={primaryAction}>
              <Mail size={16} aria-hidden="true" /> Email the events team
            </a>
            <a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4">
              <Phone size={16} aria-hidden="true" /> {contact.phone}
            </a>
          </div>
        </section>
      </div>
    </section>
  )
}
