import { corporatePackagesData } from '../src/data/corporatePackages.js'

export const CORPORATE_PACKAGES_KEY = 'corporate-packages'

function matchesShape(value, template) {
  if (Array.isArray(template)) {
    return Array.isArray(value) && value.every((entry) => matchesShape(entry, template[0] ?? ''))
  }

  if (template && typeof template === 'object') {
    return value != null && typeof value === 'object' && !Array.isArray(value) &&
      Object.entries(template).every(([key, field]) => matchesShape(value[key], field))
  }

  if (typeof template === 'string') return typeof value === 'string' && value.trim().length > 0
  if (typeof template === 'number') return Number.isFinite(value) && value >= 0
  return typeof value === typeof template
}

export function validateCorporatePackages(content) {
  if (!matchesShape(content, corporatePackagesData) || content.packages.length === 0) {
    return 'Corporate packages require complete package, comparison, menu, contact, and terms fields.'
  }

  const packageIds = new Set(content.packages.map(({ id }) => id))
  if (packageIds.size !== content.packages.length || content.packages.some(({ popular }) => popular !== undefined && typeof popular !== 'boolean')) {
    return 'Use unique package IDs and a true or false value for Most Popular.'
  }

  const comparisonIds = new Set(content.comparisonTable.map(({ id }) => id))
  if (comparisonIds.size !== content.comparisonTable.length || comparisonIds.size !== packageIds.size ||
      [...comparisonIds].some((id) => !packageIds.has(id))) {
    return 'Each package needs exactly one comparison row with the same ID.'
  }

  return ''
}
