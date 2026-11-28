import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { ADMIN_PATHS, getPageSeo, PUBLIC_PAGES, SITE_ORIGIN } from '../shared/siteSeo.js'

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
    const heroImage = page.image.slice(SITE_ORIGIN.length)
    tags.push(`<link rel="preload" as="image" href="${escapeHtml(heroImage)}" fetchpriority="high">`)
  }
  return tags.join('\n  ')
}

function renderSummary(page) {
  return `<main style="max-width:42rem;margin:3rem auto;padding:0 1.25rem">
    <h1>${escapeHtml(page.heading)}</h1>
    ${page.description ? `<p>${escapeHtml(page.description)}</p>` : ''}
    ${page.detail ? `<p>${escapeHtml(page.detail)}</p>` : ''}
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
        return template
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
