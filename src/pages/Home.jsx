import { motion } from 'framer-motion'
import { ArrowRight, Clock, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import SEO from '../components/SEO'
import { useMenu } from '../context/MenuContext'
import { useSiteContent } from '../context/SiteContentContext'
import { getCdnUrl } from '../utils/cdn'

const DIRECTIONS_URL = 'https://www.openstreetmap.org/search?query=Vaishnavi%20Splendora%20Gachibowli'

const PLACE_IMAGES = {
  hero: '/assets/Tanha Ambiance/Ambiance-9.webp',
  visit: '/assets/Tanha Ambiance/Ambiance-1.webp',
  room: '/assets/Tanha Ambiance/Ambiance-21.webp',
  rooftop: '/assets/Tanha Ambiance/Ambiance-24.webp'
}

function DishCard({ item, index }) {
  return (
    <article className="tk-dish-card">
      <Link to="/menu" className="tk-dish-image" aria-label={`See ${item.title} on the menu`}>
        <img
          src={getCdnUrl(item.image)}
          alt={item.title}
          loading={index < 2 ? 'eager' : 'lazy'}
          decoding="async"
        />
      </Link>
      <div className="tk-dish-copy">
        <div className="tk-dish-heading">
          <h3>{item.title}</h3>
          <span>₹{item.price}</span>
        </div>
        <p>{item.desc}</p>
      </div>
    </article>
  )
}

export default function Home() {
  const { bentoItems } = useMenu()
  const { contact } = useSiteContent()
  const featuredDishes = bentoItems.slice(0, 3)

  return (
    <main id="main-content" className="tk-home">
      <SEO
        title="Tanah Kitchen & Bar | Rooftop Restaurant in Gachibowli"
        description="Tanah Kitchen & Bar in Gachibowli, Hyderabad, with indoor dining, an open-sky rooftop, Indian food and craft cocktails."
        schema={{
          '@context': 'https://schema.org',
          '@type': ['Restaurant', 'BarOrPub'],
          name: 'Tanah Kitchen & Bar',
          url: 'https://tanahkitchen.com/',
          telephone: '+91-8977730291',
          servesCuisine: ['South Indian', 'North Indian', 'Continental', 'Asian'],
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Vaishnavi Splendora, opposite Meenakshi Bamboos',
            addressLocality: 'Gachibowli',
            addressRegion: 'Telangana',
            addressCountry: 'IN'
          }
        }}
      />

      <section className="tk-hero" aria-labelledby="home-title">
        <motion.div
          className="tk-hero-photo"
          initial={{ opacity: 0, scale: 1.025 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <img
            src={getCdnUrl(PLACE_IMAGES.hero)}
            alt="Dining room at Tanah Kitchen & Bar"
            fetchPriority="high"
            decoding="async"
          />
        </motion.div>

        <motion.div
          className="tk-wrap tk-hero-copy"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          data-enter
        >
          <div>
            <p className="tk-kicker">Tanah Kitchen &amp; Bar</p>
            <h1 id="home-title">Restaurant &amp; rooftop bar, Gachibowli</h1>
          </div>
          <div className="tk-hero-action">
            <p>Indoor dining and an open-sky rooftop, daily from 12 PM.</p>
            <Link to="/book" className="tk-button tk-button-primary">
              Reserve a table <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      </section>

      <section className="tk-section tk-visit" id="visit" aria-labelledby="visit-title">
        <div className="tk-wrap tk-visit-grid">
          <div className="tk-visit-panel">
            <p className="tk-kicker">Visit Tanah</p>
            <h2 id="visit-title" className="tk-address">Vaishnavi Splendora, Gachibowli</h2>

            <div className="tk-visit-details">
              <div>
                <MapPin aria-hidden="true" />
                <p>{contact.address}</p>
              </div>
              <div>
                <Clock aria-hidden="true" />
                <p>{contact.timings.weekdays}<br />{contact.timings.weekends}</p>
              </div>
            </div>

            <div className="tk-actions">
              <a className="tk-button tk-button-secondary" href={DIRECTIONS_URL} target="_blank" rel="noreferrer">
                Get directions
              </a>
              <a className="tk-text-link" href={`tel:${contact.phone1.replace(/\s+/g, '')}`}>
                <Phone aria-hidden="true" /> Call Tanah
              </a>
            </div>
          </div>

          <figure className="tk-photo tk-photo-develops" data-moment="picture-develops">
            <img src={getCdnUrl(PLACE_IMAGES.visit)} alt="Tanah Kitchen & Bar interior" loading="lazy" />
          </figure>
        </div>
      </section>

      <section className="tk-section tk-menu-preview" aria-labelledby="menu-title">
        <div className="tk-wrap">
          <div className="tk-section-head">
            <div>
              <p className="tk-kicker">From the kitchen</p>
              <h2 id="menu-title">Featured dishes from Tanah</h2>
            </div>
            <Link to="/menu" className="tk-text-link">
              See the full menu <ArrowRight aria-hidden="true" />
            </Link>
          </div>

          <div className="tk-dish-grid">
            {featuredDishes.map((item, index) => (
              <DishCard key={item.id || item.title} item={item} index={index} />
            ))}
          </div>
        </div>
      </section>

      <section className="tk-section tk-place" aria-labelledby="place-title">
        <div className="tk-wrap">
          <div className="tk-section-head tk-place-head">
            <div>
              <p className="tk-kicker">Two ways to settle in</p>
              <h2 id="place-title">The dining room and rooftop</h2>
            </div>
            <div className="tk-place-action">
              <p>Choose the indoor room for a long lunch or move upstairs for dinner under the open sky.</p>
              <Link to="/book" className="tk-button tk-button-primary">Reserve a table</Link>
            </div>
          </div>

          <div className="tk-photo-pair">
            <figure className="tk-photo">
              <img src={getCdnUrl(PLACE_IMAGES.room)} alt="Indoor dining room at Tanah" loading="lazy" />
            </figure>
            <figure className="tk-photo">
              <img src={getCdnUrl(PLACE_IMAGES.rooftop)} alt="Open-air rooftop dining at Tanah" loading="lazy" />
            </figure>
          </div>
        </div>
      </section>

    </main>
  )
}
