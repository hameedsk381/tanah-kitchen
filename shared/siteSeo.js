export const SITE_ORIGIN = 'https://tanahkitchenandbar.com'
export const LEGACY_HOSTS = ['www.tanahkitchenandbar.com', 'tanahkitchen.com', 'www.tanahkitchen.com']

export const PUBLIC_PAGES = {
  '/': {
    title: 'Tanah Kitchen & Bar | Rooftop Dining in Gachibowli',
    heading: 'Tanah Kitchen & Bar in Gachibowli, Hyderabad',
    description: 'Visit Tanah Kitchen & Bar for rooftop and indoor dining, South Indian food and signature cocktails in Gachibowli, Hyderabad. View the menu or book a table.',
    image: '/assets/Tanha%20Ambiance/Ambiance-9.webp'
  },
  '/menu': {
    title: 'Food & Drinks Menu | Tanah Kitchen & Bar, Gachibowli',
    heading: 'Food and drinks menu',
    description: 'Browse South Indian dishes, wood-fired pizzas, desserts and Liquid Library signature cocktails at Tanah Kitchen & Bar in Gachibowli, Hyderabad.',
    detail: 'Signature cocktails include Palapitta Song, Godavari Gulabi and Japanese Blossom.'
  },
  '/book': {
    title: 'Book a Table | Tanah Kitchen & Bar, Gachibowli',
    heading: 'Table reservations and group dining',
    description: 'Reserve a table at Tanah Kitchen & Bar in Gachibowli. Choose your date, time and party size, or enquire about corporate dining.',
    detail: 'For group dining enquiries, call +91 89777 30291.'
  },
  '/contact': {
    title: 'Hours & Directions | Tanah Kitchen & Bar, Gachibowli',
    heading: 'Contact and directions',
    description: 'Find Tanah Kitchen & Bar on the 5th floor of Vaishnavi Splendora, near AIG Hospital in Gachibowli, Hyderabad. Call +91 89777 30291.'
  },
  '/about': {
    title: 'About Tanah Kitchen & Bar | Gachibowli, Hyderabad',
    heading: 'About Tanah Kitchen & Bar',
    description: 'Learn about the design, food and hospitality behind Tanah Kitchen & Bar, an indoor restaurant and rooftop bar in Gachibowli.'
  },
  '/gallery': {
    title: 'Restaurant & Rooftop Photos | Tanah Kitchen & Bar',
    heading: 'Tanah Kitchen & Bar gallery',
    description: 'See the indoor dining room, rooftop seating, food and cocktails at Tanah Kitchen & Bar in Gachibowli, Hyderabad.',
    image: '/assets/Tanha%20Ambiance/Ambiance-25.webp'
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Tanah Kitchen & Bar',
    heading: 'Privacy policy',
    description: 'Read how Tanah Kitchen & Bar collects, uses and protects information you share when using its website and reservation services.'
  },
  '/terms-and-conditions': {
    title: 'Terms and Conditions | Tanah Kitchen & Bar',
    heading: 'Terms and conditions',
    description: 'Read the terms for using the Tanah Kitchen & Bar website and its reservation services.'
  }
}

export const PAGE_ALIASES = { '/privacy': '/privacy-policy', '/terms': '/terms-and-conditions', '/index.html': '/' }
export const ADMIN_PATHS = ['/admin', '/admin/menu', '/menu-manager']

const RESTAURANT_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': ['Restaurant', 'BarOrPub'],
  '@id': SITE_ORIGIN + '/#restaurant',
  name: 'Tanah Kitchen & Bar',
  url: SITE_ORIGIN + '/',
  image: SITE_ORIGIN + PUBLIC_PAGES['/'].image,
  telephone: '+91-8977730291',
  email: 'reservations@tanahkitchen.com',
  servesCuisine: ['South Indian', 'North Indian', 'Continental'],
  address: {
    '@type': 'PostalAddress',
    streetAddress: '5th Floor, Vaishnavi Splendora, opposite Meenakshi Bamboos, near AIG Hospital',
    addressLocality: 'Hyderabad',
    addressRegion: 'Telangana',
    postalCode: '500032',
    addressCountry: 'IN'
  },
  geo: { '@type': 'GeoCoordinates', latitude: 17.44367702161119, longitude: 78.36776618465711 },
  hasMenu: SITE_ORIGIN + '/menu',
  acceptsReservations: SITE_ORIGIN + '/book'
}

export function normalizePagePath(pathname) {
  const path = pathname.toLowerCase().replace(/\/+$/, '') || '/'
  return Object.hasOwn(PAGE_ALIASES, path) ? PAGE_ALIASES[path] : path
}

export function getPageSeo(pathname) {
  const path = normalizePagePath(pathname)
  if (Object.hasOwn(PUBLIC_PAGES, path)) {
    const page = PUBLIC_PAGES[path]
    return {
      ...page,
      canonical: SITE_ORIGIN + path,
      image: SITE_ORIGIN + (page.image || '/assets/logo.png'),
      robots: 'index, follow, max-image-preview:large',
      schema: path === '/' ? RESTAURANT_SCHEMA : null
    }
  }
  const isAdmin = ADMIN_PATHS.includes(path)
  return {
    title: isAdmin ? 'Menu Administration | Tanah Kitchen & Bar' : 'Page Not Found | Tanah Kitchen & Bar',
    heading: isAdmin ? 'Menu administration' : 'Page not found',
    description: isAdmin ? '' : 'Find the Tanah Kitchen & Bar menu, reservations and contact details.',
    robots: 'noindex, follow'
  }
}
