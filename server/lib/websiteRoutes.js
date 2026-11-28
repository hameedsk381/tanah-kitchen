import express from 'express'
import path from 'node:path'
import { ADMIN_PATHS, LEGACY_HOSTS, normalizePagePath, PUBLIC_PAGES, SITE_ORIGIN } from '../../shared/siteSeo.js'

const isRetrieval = (req) => req.method === 'GET' || req.method === 'HEAD'
const isBackendPath = (pathname) => /^\/(api|uploads)(\/|$)/i.test(pathname)
const requestQuery = (req) => req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : ''

export function redirectLegacyHostname(req, res, next) {
  const host = (req.get('host') || '').split(':')[0].toLowerCase()
  if (!isRetrieval(req) || !LEGACY_HOSTS.includes(host) || isBackendPath(req.path)) return next()

  const normalized = normalizePagePath(req.path)
  const pathname = Object.hasOwn(PUBLIC_PAGES, normalized) ? normalized : req.path
  return res.redirect(308, SITE_ORIGIN + pathname + requestQuery(req))
}

export function websiteRoutes(distDir, staticOptions) {
  const router = express.Router()

  router.use((req, res, next) => {
    if (!isRetrieval(req) || isBackendPath(req.path)) return next()

    const pathname = normalizePagePath(req.path)
    const isPublicPage = Object.hasOwn(PUBLIC_PAGES, pathname)
    const isAdminPage = ADMIN_PATHS.includes(pathname)

    if ((isPublicPage || isAdminPage) && req.path !== pathname) {
      return res.redirect(308, pathname + requestQuery(req))
    }
    let decodedPath
    try {
      decodedPath = decodeURIComponent(req.path)
    } catch {
      return res.sendStatus(400)
    }
    if (/^\/_pages([/\\]|$)/i.test(decodedPath)) return res.sendStatus(404)
    if (pathname === '/404.html') return res.status(404).sendFile(path.join(distDir, '404.html'))
    if (!isPublicPage && !isAdminPage) return next()

    const file = pathname === '/' ? 'index.html' : path.join('_pages', isAdminPage ? 'admin.html' : pathname.slice(1) + '.html')
    return res.sendFile(path.join(distDir, file), { cacheControl: false, headers: { 'Cache-Control': 'no-cache' } })
  })

  router.use(express.static(distDir, { ...staticOptions, index: false, redirect: false }))
  router.use((req, res, next) => {
    if (!isRetrieval(req) || isBackendPath(req.path) || /^\/assets(\/|$)/i.test(req.path)) return next()
    return res.status(404).sendFile(path.join(distDir, '404.html'), { maxAge: 0 })
  })

  return router
}
