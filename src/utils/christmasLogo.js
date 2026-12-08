import { isFestiveSeason } from './season.js'

const logos = {
  white: { src: '/assets/logos/tanah-christmas-2026-white.webp', width: 432, height: 377 },
  red: { src: '/assets/logos/tanah-christmas-2026-red.webp', width: 432, height: 377 }
}

export function getChristmasLogo(variant, date = new Date()) {
  const christmasYear = date.getMonth() === 0 ? date.getFullYear() - 1 : date.getFullYear()
  return christmasYear === 2026 && isFestiveSeason(date) ? logos[variant] : null
}
