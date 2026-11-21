import { Link } from 'react-router-dom'
import { useSiteContent } from '../context/SiteContentContext'
import { getCdnUrl } from '../utils/cdn'

const links = [
  { label: 'About', path: '/about' },
  { label: 'Menu', path: '/menu' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Reserve a table', path: '/book' },
  { label: 'Contact', path: '/contact' }
]

const DIRECTIONS_URL = 'https://www.openstreetmap.org/search?query=Vaishnavi%20Splendora%20Gachibowli'

export default function Footer() {
  const { contact } = useSiteContent()

  return (
    <footer className="tk-footer">
      <div className="tk-wrap">
        <div className="tk-footer-close">
          <div>
            <p>Table reservations</p>
            <h2>Plan lunch, dinner or a group table</h2>
          </div>
          <Link to="/book" className="tk-button tk-button-primary">Reserve a table</Link>
        </div>

        <div className="tk-footer-main">
          <div className="tk-footer-brand">
            <Link to="/" aria-label="Tanah Kitchen & Bar home">
              <img src={getCdnUrl('/assets/logos/logo-telugu-horizontal-light.png')} alt="Tanah Kitchen & Bar" />
            </Link>
            <p>Restaurant and rooftop bar in Gachibowli, Hyderabad.</p>
          </div>

          <div>
            <h3>Visit</h3>
            <p>{contact.address}</p>
            <a href={DIRECTIONS_URL} target="_blank" rel="noreferrer">Get directions</a>
          </div>

          <div>
            <h3>Contact</h3>
            <a href={`tel:${contact.phone1.replace(/\s+/g, '')}`}>{contact.phone1}</a>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
            <p>{contact.timings.weekdays}<br />{contact.timings.weekends}</p>
          </div>

          <nav aria-label="Footer navigation">
            <h3>Pages</h3>
            {links.map((link) => <Link key={link.path} to={link.path}>{link.label}</Link>)}
          </nav>
        </div>

        <div className="tk-footer-legal">
          <span>© {new Date().getFullYear()} Tanah Kitchen &amp; Bar</span>
          <div>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
