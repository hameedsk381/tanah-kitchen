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
  '/packages': {
    title: 'Corporate Dining Packages | Tanah Kitchen & Bar',
    heading: 'Corporate dining packages in Gachibowli',
    description: 'Compare corporate dining packages, prices, food and drink options, and booking terms at Tanah Kitchen & Bar in Gachibowli, Hyderabad.',
    image: '/assets/Tanha%20Ambiance/Ambiance-25.webp'
  },
  '/contact': {
    title: 'Hours & Directions | Tanah Kitchen & Bar, Gachibowli',
    heading: 'Contact and directions',
    description: 'Find Tanah Kitchen & Bar on the 5th floor of Vaishnavi Splendora, near AIG Hospital in Gachibowli, Hyderabad. Call +91 89777 30291.'
  },
  '/about': {
    title: 'About Tanah Kitchen & Bar | Gachibowli, Hyderabad',
    heading: 'About Tanah Kitchen & Bar',
    description: 'Learn about the design, food and hospitality behind Tanah Kitchen & Bar, an indoor restaurant and rooftop bar in Gachibowli.',
    detail: 'Named after the word meaning ‘Earth’, Tanah is designed as a gathering place where teams and professionals come together beyond the work place to unwind after work, share exceptional food, celebrate achievements, strengthen relationships, and create memorable experiences. Whether it’s a dinner for 10 or a celebration for 200, Tanah creates private dining experiences people remember.'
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

export const MENU_PLACEHOLDER = '<!-- menu-items -->'
export const MENU_SCHEMA_PLACEHOLDER = '<!-- menu-schema -->'

export const BUSINESS = {
  address: '5th Floor, Vaishnavi Splendora, opp Meenakshi Bamboos, beside AIG Hospital, Gachibowli, Hyderabad, Telangana 500032',
  phoneDisplay: '+91 89777 30291',
  phoneHref: 'tel:+918977730291',
  hours: ['Sunday – Thursday: 12:00 PM – 11:00 PM', 'Friday & Saturday: 12:00 PM – 12:00 AM']
}

export const CONTACT_FAQ = [
  {
    question: 'What are the opening hours of Tanah Kitchen & Bar?',
    answer: 'Sunday to Thursday from 12:00 PM to 11:00 PM, and Friday and Saturday from 12:00 PM to 12:00 AM.'
  },
  {
    question: 'Where is Tanah Kitchen & Bar?',
    answer: 'On the 5th floor of Vaishnavi Splendora, opposite Meenakshi Bamboos and beside AIG Hospital, in Gachibowli, Hyderabad.'
  },
  {
    question: 'Is there parking?',
    answer: 'Yes, valet parking is available.'
  },
  {
    question: 'Can I sit on the rooftop?',
    answer: 'Yes. When you book, you can ask for rooftop open-air seating, indoor dining, or the first available table.'
  },
  {
    question: 'How do I reserve a table?',
    answer: 'Book online at tanahkitchenandbar.com/book or call +91 89777 30291.'
  },
  {
    question: 'Do you host corporate events and private parties?',
    answer: 'Yes. Tanah hosts private and corporate dining for groups of 10 to 200 guests. Call +91 89777 30291 or use the booking page to enquire.'
  }
]

const FAQ_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: CONTACT_FAQ.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer }
  }))
}

const RESTAURANT_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': ['Restaurant', 'BarOrPub'],
  '@id': SITE_ORIGIN + '/#restaurant',
  name: 'Tanah Kitchen & Bar',
  url: SITE_ORIGIN + '/',
  image: [
    SITE_ORIGIN + PUBLIC_PAGES['/'].image,
    SITE_ORIGIN + '/assets/Tanha%20Ambiance/Ambiance-25.webp',
    SITE_ORIGIN + '/assets/Tanha%20Food/food-3.webp'
  ],
  logo: SITE_ORIGIN + '/assets/logo.png',
  priceRange: '₹79 – ₹1,799',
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
  geo: { '@type': 'GeoCoordinates', latitude: 17.4434109, longitude: 78.3678091 },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
      opens: '12:00',
      closes: '23:00'
    },
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Friday', 'Saturday'],
      opens: '12:00',
      closes: '23:59'
    }
  ],
  hasMap: 'https://maps.google.com/?cid=18046136938287002385',
  sameAs: ['https://maps.google.com/?cid=18046136938287002385'],
  hasMenu: SITE_ORIGIN + '/menu',
  acceptsReservations: SITE_ORIGIN + '/book'
}

const PAGE_SCHEMA = { '/': RESTAURANT_SCHEMA, '/contact': FAQ_SCHEMA }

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
      faq: path === '/contact' ? CONTACT_FAQ : null,
      schema: PAGE_SCHEMA[path] || null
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
