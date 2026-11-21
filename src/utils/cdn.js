export const CDN_BASE = (import.meta.env.VITE_CDN_BASE || '').replace(/\/$/, '')

export const getCdnUrl = (path) => {
  if (!path) return path
  if (/^https?:\/\//i.test(path)) return path
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  return CDN_BASE ? `${CDN_BASE}${cleanPath}` : cleanPath
}
