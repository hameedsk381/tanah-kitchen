import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { ADMIN_PATHS, BUSINESS, getPageSeo, MENU_PLACEHOLDER, MENU_SCHEMA_PLACEHOLDER, PUBLIC_PAGES, SITE_ORIGIN } from '../shared/siteSeo.js'

// Must match the hero <picture> in src/pages/Home.jsx so each screen preloads only the file it uses.
const HERO_PRELOAD = {
  portrait: '/assets/Tanha%20Ambiance/Ambiance-9-mobile.webp',
  landscape: '/assets/Tanha%20Ambiance/Ambiance-9.webp'
}

const escapeHtml = (value) => value.replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char])

function renderHead(page) {
  const tags = [
    `<title data-initial-seo>${escapeHtml(page.title)}</title>`,
    `<meta data-initial-seo name="robots" content="${escapeHtml(page.robots)}">`
  ]
  if (page.description) {
    tags.push(`<meta data-initial-seo name="description" content="${escapeHtml(page.description)}">`)
  }
  if (page.canonical) {
    tags.push(`<link data-initial-seo rel="canonical" href="${escapeHtml(page.canonical)}">`)
    for (const [property, value] of Object.entries({
      'og:site_name': 'Tanah Kitchen & Bar',
      'og:type': 'website',
      'og:locale': 'en_IN',
      'og:title': page.title,
      'og:description': page.description,
      'og:url': page.canonical,
      'og:image': page.image
    })) {
      tags.push(`<meta data-initial-seo property="${property}" content="${escapeHtml(value)}">`)
    }
    for (const [name, value] of Object.entries({
      'twitter:card': 'summary_large_image',
      'twitter:title': page.title,
      'twitter:description': page.description,
      'twitter:image': page.image
    })) {
      tags.push(`<meta data-initial-seo name="${name}" content="${escapeHtml(value)}">`)
    }
  }
  if (page.schema) {
    tags.push(`<script data-initial-seo type="application/ld+json">${JSON.stringify(page.schema).replaceAll('<', '\\u003c')}</script>`)
  }
  if (page.canonical === SITE_ORIGIN + '/') {
    for (const orientation of ['portrait', 'landscape']) {
      tags.push(`<link rel="preload" as="image" href="${escapeHtml(HERO_PRELOAD[orientation])}" media="(orientation: ${orientation})" fetchpriority="high">`)
    }
  }
  if (page.canonical?.endsWith('/menu')) tags.push(MENU_SCHEMA_PLACEHOLDER)
  return tags.join('\n  ')
}

function renderSummary(page) {
  return `<main style="max-width:42rem;margin:3rem auto;padding:0 1.25rem">
    <h1>${escapeHtml(page.heading)}</h1>
    ${page.description ? `<p>${escapeHtml(page.description)}</p>` : ''}
    ${page.detail ? `<p>${escapeHtml(page.detail)}</p>` : ''}
    ${page.canonical?.endsWith('/menu') ? MENU_PLACEHOLDER : ''}
    ${page.faq ? `<section aria-label="Frequently asked questions">
      <h2>Frequently asked questions</h2>
      ${page.faq.map(({ question, answer }) => `<h3>${escapeHtml(question)}</h3>
      <p>${escapeHtml(answer)}</p>`).join('\n      ')}
    </section>` : ''}
    ${page.canonical ? `<section aria-label="Visit Tanah Kitchen & Bar">
      <h2>Visit us</h2>
      <p>${escapeHtml(BUSINESS.address)}</p>
      <p>${BUSINESS.hours.map(escapeHtml).join('<br>')}</p>
      <p>Reservations: <a href="${BUSINESS.phoneHref}">${escapeHtml(BUSINESS.phoneDisplay)}</a></p>
    </section>` : ''}
    <nav aria-label="Restaurant links"><a href="/">Home</a> · <a href="/menu">Menu</a> · <a href="/book">Book a table</a> · <a href="/contact">Contact</a></nav>
  </main>`
}

export function buildSitePages() {
  return {
    name: 'tanah-site-pages',
    apply: 'build',
    async writeBundle({ dir }) {
      const indexPath = path.join(dir, 'index.html')
      const template = await readFile(indexPath, 'utf8')
      if (!template.includes('<!-- page-seo -->') || !template.includes('<!-- page-summary -->')) {
        throw new Error('The website shell is missing its SEO placeholders')
      }
      const render = (pathname) => {
        const page = getPageSeo(pathname)
        const shell = page.canonical ? template : template
          .replace(/<!-- Meta Pixel Code -->[\s\S]*?<!-- End Meta Pixel Code -->/, '')
          .replace(/<!-- Meta Pixel NoScript -->[\s\S]*?<!-- End Meta Pixel NoScript -->/, '')
        return shell
          .replace('<!-- page-seo -->', () => renderHead(page))
          .replace('<!-- page-summary -->', () => renderSummary(page))
      }
      const routeDir = path.join(dir, '_pages')
      await mkdir(routeDir, { recursive: true })
      await Promise.all([
        writeFile(indexPath, render('/')),
        ...Object.keys(PUBLIC_PAGES).filter((pathname) => pathname !== '/').map((pathname) =>
          writeFile(path.join(routeDir, pathname.slice(1) + '.html'), render(pathname))
        ),
        writeFile(path.join(routeDir, 'admin.html'), render(ADMIN_PATHS[0])),
        writeFile(path.join(dir, '404.html'), render('/404.html'))
      ])
    }
  }
}
