const MEAT_IN_NAME = /\b(?:non[\s-]*veg(?:etarian)?|chicken|mutton|kodi|fish|prawns?|lamb|shrimp|crab|eggs?|anchov(?:y|ies)|netallu|wings|pepperoni|meat|bacon|pork|beef|duck|tuna|salmon|squid|calamari|murg|murgh|tangdi|kalmi|boti)\b/i
const DRINK_CATEGORY = /^(?:drinks?|beverages?|cocktails?|mocktails?|shooters?|spirits?|beers?|wines?|liquor|soft drinks?|liquid library|whisk(?:e)?y|single malt|vodka|gin|tequila|rum|brandy)\b/i
const SPECIAL_TAGS = new Set(['signature', 'chef special', 'chef selection', 'must try', 'bestseller', 'best seller', 'special'])

// Older menu imports include spelling variants and drinks filed under Lunch.
const DRINK_ALIASES = {
  'espreesso martini': 'espresso martini',
  liit: 'lit',
  'profit & loass(p&l)': 'profit & loss (p&l)',
  'fesh juice (orange,watermelon)': 'fresh juice (orange, watermelon)',
  'aerated water(glass)sodav': 'aerated water (glass)',
  'sula zinfandle': 'sula zinfandel',
  "jacob's creek chardonny": "jacob's creek chardonnay",
  'sula chardonny white': 'sula chardonnay white',
  'don jio': 'don julio',
  'don angle': 'don angelo',
  beefeter: 'beefeater',
  'eco of tanah': 'echo of tanah'
}

const EXTRA_DRINKS = [
  'Hot Toddy', 'Bloody Mary', 'Fizzy Pineapple', 'Virgin Pima Colada',
  "Bartender's Special", 'Classic Picante', 'Virgin Hot Toddy', 'Butter Milk',
  'Thumsup', 'Breezer(Canberry)', 'Xclamation Reserve Rum', 'Desimondi',
  'Smirnoff', 'Red Wine'
]

function drinkKey(name) {
  return name.toLowerCase()
    .replace(/\b\d+\s*ml\b/g, '')
    .replace(/[^a-z0-9]/g, '')
}

const aliases = new Map(Object.entries(DRINK_ALIASES).map(([alias, name]) => [drinkKey(alias), drinkKey(name)]))
const extraDrinks = new Set(EXTRA_DRINKS.map(drinkKey))

export function classifyMenuItems(items, liquidSections) {
  const knownDrinks = new Set(liquidSections.flatMap((section) => [
    ...(section.items ?? []),
    ...(section.subsections ?? []).flatMap((subsection) => subsection.items ?? [])
  ]).map((item) => drinkKey(item.name)))

  const foodItems = []
  const extraLiquidItems = new Map()
  for (const item of items) {
    const key = drinkKey(item.name)
    const catalogKey = aliases.get(key) ?? key
    const category = item.category?.trim() || 'Main Course'

    if (knownDrinks.has(catalogKey)) continue
    if (extraDrinks.has(key) || DRINK_CATEGORY.test(category)) {
      extraLiquidItems.set(catalogKey, { name: item.name, desc: item.desc })
      continue
    }

    const tags = Array.isArray(item.tags) ? item.tags.filter((tag) => typeof tag === 'string') : []
    const hasDietaryFlag = typeof item.nonVeg === 'boolean' || typeof item.isVeg === 'boolean'
    const nonVeg = item.nonVeg === true || item.isVeg === false ||
      MEAT_IN_NAME.test(item.name) || /\b(?:non[\s-]*veg|seafood|wings)\b/i.test(category) ||
      (!hasDietaryFlag && MEAT_IN_NAME.test(item.desc ?? ''))

    foodItems.push({
      ...item,
      tags,
      mappedCategory: category,
      nonVeg,
      special: item.special === true || tags.some((tag) => SPECIAL_TAGS.has(tag.trim().toLowerCase()))
    })
  }

  return { foodItems, extraLiquidItems: [...extraLiquidItems.values()] }
}

export function matchesDietaryFilter(item, filter) {
  if (filter === 'veg') return !item.nonVeg
  if (filter === 'non-veg') return item.nonVeg
  if (filter === 'special') return item.special
  return true
}

export function matchesMenuSearch(item, query) {
  const text = query.trim().toLowerCase()
  return !text || [item.name, item.desc, item.tag, ...(item.tags ?? [])].some((value) => value?.toLowerCase().includes(text))
}
