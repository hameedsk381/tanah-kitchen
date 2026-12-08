import { VegMark, NonVegMark } from '../components/DietaryMark'
import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import MenuSearch from '../components/MenuSearch'
import { useMenu } from '../context/MenuContext'
import { liquidLibraryData } from '../data/barMenuData'
import { getCdnUrl } from '../utils/cdn'
import { getChristmasLogo } from '../utils/christmasLogo'
import { classifyMenuItems, matchesDietaryFilter, matchesMenuSearch } from '../utils/menuClassification'

function getPairingSuggestion(item) {
  if (item.pairing) return item.pairing
  if (item.category === 'Cocktails' || item.category === 'Beverages') return null
  return '🍹 Pairs with: Artisanal House Mocktail / Cocktail'
}

export default function Menu() {
  const { items: contextItems, contentErrors, isLoading, menuConfig = {} } = useMenu()
  const christmasLogo = getChristmasLogo('white')
  const [menuType, setMenuType] = useState('food') // 'food' or 'liquid'
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [dietaryFilter, setDietaryFilter] = useState('all') // 'all', 'veg', 'non-veg', 'special'
  const [{ query: searchQuery, dishId }, setSearch] = useState({ query: '', dishId: null })
  const [hoveredItem, setHoveredItem] = useState(null)
  const [liquidSearch, setLiquidSearch] = useState({ query: '', itemId: null })


  const { foodItems, extraLiquidItems } = useMemo(
    () => classifyMenuItems(contextItems, liquidLibraryData),
    [contextItems]
  )
  const liquidSections = useMemo(() => {
    const sections = extraLiquidItems.length
      ? [...liquidLibraryData, { id: 'other-drinks', name: 'More Drinks', items: extraLiquidItems }]
      : liquidLibraryData
    return sections.map((section) => ({
      ...section,
      items: section.items?.map((item, index) => ({
        ...item, id: `${section.id}-${index}`, mappedCategory: section.name
      })),
      subsections: section.subsections?.map((group, groupIndex) => ({
        ...group,
        items: group.items.map((item, index) => ({
          ...item, id: `${section.id}-${groupIndex}-${index}`, mappedCategory: group.title
        }))
      }))
    }))
  }, [extraLiquidItems])

  const drinkItems = useMemo(() => liquidSections.flatMap((section) => [
    ...(section.items ?? []),
    ...(section.subsections ?? []).flatMap((group) => group.items)
  ]), [liquidSections])

  const visibleLiquidSections = useMemo(() => {
    if (!liquidSearch.query) return liquidSections
    const matchesDrink = (item) => liquidSearch.itemId
      ? item.id === liquidSearch.itemId
      : matchesMenuSearch(item, liquidSearch.query)
    return liquidSections.map((section) => ({
      ...section,
      items: section.items?.filter(matchesDrink),
      subsections: section.subsections?.map((group) => ({
        ...group, items: group.items.filter(matchesDrink)
      })).filter((group) => group.items.length)
    })).filter((section) => section.items?.length || section.subsections?.length)
  }, [liquidSections, liquidSearch])

  const categoryCounts = useMemo(() => {
    const counts = { All: 0, _vegTotal: 0, _nvTotal: 0, _specialTotal: 0 }
    for (const item of foodItems) {
      if (item.nonVeg) counts._nvTotal++
      else counts._vegTotal++
      if (item.special) counts._specialTotal++
      if (matchesDietaryFilter(item, dietaryFilter)) {
        counts.All++
        counts[item.mappedCategory] = (counts[item.mappedCategory] || 0) + 1
      }
    }
    return counts
  }, [foodItems, dietaryFilter])

  const availableCategories = ['All', ...new Set(foodItems.map((item) => item.mappedCategory))]
    .filter((category) => category === 'All' || categoryCounts[category] > 0)

  const handleDietaryFilterChange = (filter) => {
    setDietaryFilter(filter)
    setHoveredItem(null)
    if (selectedCategory !== 'All' && !foodItems.some((item) =>
      item.mappedCategory === selectedCategory && matchesDietaryFilter(item, filter)
    )) {
      setSelectedCategory('All')
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [menuType])

  const [featuredOffset] = useState(() => Math.random())
  const trendingItems = useMemo(() => {
    if (menuType !== 'food') return []
    const specials = foodItems.filter((item) => item.special)
    const pool = specials.length >= 3 ? specials : foodItems
    const start = Math.floor(featuredOffset * pool.length)
    return [...pool.slice(start), ...pool.slice(0, start)].slice(0, 3)
  }, [menuType, foodItems, featuredOffset])

  const applyMenuSearch = (query, selectedDishId = null) => {
    setSearch({ query, dishId: selectedDishId })
    setSelectedCategory('All')
    setDietaryFilter('all')
    setHoveredItem(null)
  }

  const filteredItems = useMemo(() => foodItems.filter((item) =>
    (selectedCategory === 'All' || item.mappedCategory === selectedCategory) &&
    matchesDietaryFilter(item, dietaryFilter) &&
    (dishId ? item.id === dishId : matchesMenuSearch(item, searchQuery))
  ), [selectedCategory, dietaryFilter, searchQuery, dishId, foodItems])

  const activeShowcaseItem = filteredItems.includes(hoveredItem) ? hoveredItem : filteredItems[0]

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1E1B18] pt-24 font-body">
      
      {/* 1. Page Header with Food/Liquid Switcher */}
      <section className="section-dark bg-[#5E332E] relative py-8 md:py-12 text-center border-b border-[#E5E2DC]/15">
        <div className="relative z-10 px-8 max-width-container mx-auto">
          
          {/* Main Menu Type Selector */}
          <div className="flex justify-center mb-5">
            <div className="inline-flex rounded-full border border-white/20 p-1.5 bg-black/30 backdrop-blur-md shadow-lg">
              <button
                onClick={() => setMenuType('food')}
                className={`px-8 py-2.5 rounded-full text-xs font-bold tracking-[0.2em] uppercase transition-all duration-300 cursor-pointer ${ menuType === 'food' ? 'bg-[#E5E2DC] text-[#5E332E] shadow-md' : 'text-[#E5E2DC]/80 hover:text-white' }`}
              >
                Food Menu
              </button>
              <button
                onClick={() => setMenuType('liquid')}
                className={`px-8 py-2.5 rounded-full text-xs font-bold tracking-[0.2em] uppercase transition-all duration-300 cursor-pointer ${ menuType === 'liquid' ? 'bg-[#E5E2DC] text-[#5E332E] shadow-md' : 'text-[#E5E2DC]/80 hover:text-white' }`}
              >
                Liquid Library
              </button>
            </div>
          </div>

          {menuType === 'food' ? (
            <h1 className="font-display text-3xl font-extrabold text-light-cream md:text-5xl">
              Food Menu
            </h1>
          ) : (
            <>
              <div className="mb-3 flex justify-center">
                <img
                  src={christmasLogo?.src ?? '/assets/logos/logo-wordmark-light.png'}
                  alt="Tanah Kitchen & Bar"
                  width={christmasLogo?.width}
                  height={christmasLogo?.height}
                  className={`${christmasLogo ? 'h-16 md:h-20' : 'h-8 md:h-10'} w-auto object-contain opacity-95`}
                />
              </div>
              <div className="mb-4">
                <span className="wp-badge wp-badge-gold">
                  ARTISANAL SPIRITS &amp; MIXOLOGY
                </span>
              </div>
              <h1
                className="font-display font-extrabold leading-tight text-[#E5E2DC] mb-4"
                style={{ fontSize: 'clamp(2.4rem, 5.5vw, 4.5rem)' }}
              >
                <span className="sr-only">Drinks and cocktail menu at Tanah Kitchen &amp; Bar, Gachibowli: </span>
                The Liquid Library
              </h1>
              <div className="w-20 h-[2px] bg-[#E5E2DC]/60 mx-auto rounded-full mb-4" />
              <p className="text-sm md:text-base font-light max-w-2xl mx-auto text-[#FAF8F5]/90 leading-relaxed font-body">
                From aged single malts and craft botanical gin to bespoke rooftop cocktails and refreshing mocktails—curated for discerning palates.
              </p>
            </>
          )}
        </div>
      </section>

      {menuType === 'food' && (
        <section aria-label="Find a dish" className="wp-container py-6">
          <div className="space-y-4 border-b border-[#5E332E]/10 pb-6">
            <MenuSearch
              items={foodItems}
              appliedQuery={searchQuery}
              onApply={applyMenuSearch}
              onClear={() => setSearch({ query: '', dishId: null })}
            />
            {/* Category selection */}
            <div role="group" aria-label="Dish categories">
              <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto no-scrollbar py-1">
                {availableCategories.map((cat) => {
                  const isActive = selectedCategory === cat
                  const count = categoryCounts[cat] || 0
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      aria-pressed={isActive}
                      className={`px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase cursor-pointer transition-all duration-300 whitespace-nowrap flex items-center gap-1.5 ${ isActive ? 'bg-[#5E332E] text-[#E5E2DC] shadow-sm' : 'bg-white text-[#1E1B18] border border-[#5E332E]/15 hover:border-[#5E332E]/40' }`}
                    >
                      <span>{cat}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold leading-none ${ isActive ? 'bg-[#E5E2DC]/30 text-[#E5E2DC]' : 'bg-[#5E332E]/10 text-[#5E332E]' }`}>
                        {count}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Dietary Quick Filter Row */}
            <div role="group" aria-label="Dietary filters" className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5E332E]/60 mr-1 flex-shrink-0">
                Filter:
              </span>
              {[
                { id: 'all', label: 'All Items', count: (categoryCounts._vegTotal || 0) + (categoryCounts._nvTotal || 0) },
                { id: 'veg', label: '🟢 Veg Only', count: categoryCounts._vegTotal || 0 },
                { id: 'non-veg', label: '🔴 Non-Veg', count: categoryCounts._nvTotal || 0 },
                { id: 'special', label: '✦ Chef Specials', count: categoryCounts._specialTotal || 0 },
              ].map((btn) => (
                <button
                  key={btn.id}
                  onClick={() => handleDietaryFilterChange(btn.id)}
                  aria-pressed={dietaryFilter === btn.id}
                  className={`min-h-11 px-3 py-1 rounded-lg text-xs font-semibold tracking-wider transition-all duration-200 cursor-pointer flex-shrink-0 border flex items-center gap-1.5 ${
                    dietaryFilter === btn.id
                      ? 'bg-[#5E332E] text-[#E5E2DC] border-[#5E332E] shadow-xs'
                      : 'bg-white text-[#1E1B18]/70 border-[#5E332E]/15 hover:border-[#5E332E]/40'
                  }`}
                >
                  <span>{btn.label}</span>
                  <span className="text-[10px] opacity-75">({btn.count})</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {menuType === 'food' ? (
        /* ==========================================
           FOOD MENU SECTION (Clean Card Architecture)
           ========================================== */
        <section className="bg-[#FAF8F5] pb-16 text-[#1E1B18]">
          <div className="wp-container">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
              
              {/* LEFT COLUMN: Controls & Menu list */}
              <div className="lg:col-span-7 space-y-8 w-full">
                
                {/* CHEF'S SIGNATURE HIGHLIGHTS */}
                {selectedCategory === 'All' && dietaryFilter === 'all' && !searchQuery.trim() && trendingItems.length > 0 && (
                  <div className="space-y-4 text-left">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="wp-badge wp-badge-maroon">
                          {menuConfig.chefRecommendationsTitle || 'CHEF RECOMMENDATIONS'}
                        </span>
                        <h2 className="text-sm font-bold tracking-wider uppercase text-[#5E332E]">
                          {menuConfig.chefRecommendationsSubtitle || 'Signature Highlights'}
                        </h2>
                      </div>
                      <span className="text-[11px] text-[#1E1B18]/60 font-body">Curated Gastronomy</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {trendingItems.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => setHoveredItem(item)}
                          className="group relative rounded-2xl overflow-hidden bg-white border border-[#5E332E]/10 p-3 hover:border-[#5E332E]/40 transition-all cursor-pointer shadow-sm hover:shadow-md"
                        >
                          {item.image && item.image.trim() !== '' ? (
                            <div className="aspect-square w-full rounded-xl overflow-hidden mb-2 relative">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              <div className="absolute top-1.5 left-1.5 shadow-sm">
                                {item.nonVeg ? <NonVegMark /> : <VegMark />}
                              </div>
                            </div>
                          ) : (
                            <div className="mb-2 flex items-center gap-1.5">
                              {item.nonVeg ? <NonVegMark /> : <VegMark />}
                            </div>
                          )}
                          <h4 className="font-display font-bold text-xs text-[#5E332E] line-clamp-1 group-hover:text-[#5E332E]">
                            {item.name}
                          </h4>
                          <span className="text-[10px] text-[#1E1B18]/60 font-medium block mt-0.5">
                            {item.category}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Items List */}
                <motion.div layout className="space-y-4">
                  <AnimatePresence>
                    {filteredItems.map((item) => {
                      const hasImage = Boolean(item.image && item.image.trim() !== '')
                      return (
                        <motion.div
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          key={item.id}
                          onMouseEnter={() => setHoveredItem(item)}
                          className="wp-card p-5 flex gap-4 sm:gap-5 items-start group cursor-pointer text-left hover:border-[#5E332E]/30"
                        >
                          {/* Thumbnail with Dietary Marker (Only if image exists) */}
                          {hasImage && (
                            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-black/5 flex-shrink-0 relative border border-[#5E332E]/10">
                              <img
                                src={item.image}
                                alt={item.name}
                                loading="lazy"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              <div className="absolute top-1.5 left-1.5 shadow-sm">
                                {item.nonVeg ? <NonVegMark /> : <VegMark />}
                              </div>
                            </div>
                          )}

                          {/* Text Description & Badges */}
                          <div className="flex-grow space-y-1.5 min-w-0">
                            <div className="flex items-baseline justify-between gap-3">
                              <div className="flex items-center gap-2.5 flex-wrap min-w-0">
                                {!hasImage && (
                                  <div className="flex-shrink-0">
                                    {item.nonVeg ? <NonVegMark /> : <VegMark />}
                                  </div>
                                )}
                                <h3 className="font-display text-lg font-bold text-[#5E332E] group-hover:text-[#5E332E] transition-colors leading-snug">
                                  {item.name}
                                </h3>

                                {item.special && (
                                  <span className="text-[9px] font-bold tracking-wider px-2 py-0.5 bg-[#E5E2DC]/30 text-[#5E332E] border border-[#E5E2DC] rounded-full uppercase">
                                    ✦ Special
                                  </span>
                                )}
                              </div>
                            </div>

                            <p className="text-xs font-light text-[#1E1B18]/80 leading-relaxed font-body">
                              {item.desc}
                            </p>

                            {/* Pairing Suggestion */}
                            {getPairingSuggestion(item) && (
                              <div className="text-[10px] text-[#5E332E] font-semibold flex items-center gap-1.5 pt-0.5">
                                <span className="px-2 py-0.5 bg-[#E5E2DC]/20 rounded-md border border-[#E5E2DC]/50 font-sans">
                                  {getPairingSuggestion(item)}
                                </span>
                              </div>
                            )}

                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {item.tags && item.tags.filter((tag) => tag.trim().toLowerCase() !== 'chef special').map((tag, tIdx) => (
                                <span
                                  key={tIdx}
                                  className="text-[9px] tracking-wider uppercase font-semibold text-[#5E332E] bg-[#5E332E]/5 px-2 py-0.5 rounded border border-[#5E332E]/10"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )
                    })}
                  </AnimatePresence>
                </motion.div>

                {/* Empty state */}
                {filteredItems.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-16 rounded-2xl border border-[#5E332E]/15 bg-white p-8"
                  >
                    <p className="font-display text-xl font-bold text-[#5E332E]">
                      {contentErrors.menu ? 'The food menu is temporarily unavailable.' : isLoading ? 'Loading menu…' : 'No items match your search.'}
                    </p>
                    <button
                      onClick={() => applyMenuSearch('')}
                      className="wp-btn-pill bg-[#5E332E] text-[#E5E2DC] hover:bg-[#1E1B18] mt-4 text-xs font-bold"
                    >
                      Reset Filter
                    </button>
                  </motion.div>
                )}
              </div>

              {/* RIGHT COLUMN: Sticky Hover Showcase */}
              <div className="hidden lg:block lg:col-span-5 sticky top-28 w-full text-left">
                {activeShowcaseItem ? (
                  <motion.div layout className="wp-card p-6 space-y-6 shadow-2xl border border-[#5E332E]/15">
                      <div className={`relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#5E332E]/10 flex items-center justify-center ${activeShowcaseItem.image ? 'bg-white' : 'bg-white/50'}`}>
                        <AnimatePresence mode="wait">
                          <motion.img
                            key={activeShowcaseItem.id}
                            src={activeShowcaseItem.image ? activeShowcaseItem.image : getCdnUrl('/assets/logos/logo-siren-dark.png')}
                            alt={activeShowcaseItem.name}
                            initial={{ opacity: 0, scale: 1.05 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            transition={{ duration: 0.4 }}
                            className={`w-full h-full ${activeShowcaseItem.image ? 'object-cover filter brightness-[0.88] contrast-[1.05]' : 'object-contain p-12 opacity-20 filter-none'}`}
                          />
                        </AnimatePresence>

                        <div className="absolute top-4 left-4 flex items-center gap-2">
                          <span className="text-[9px] tracking-widest uppercase bg-white/95 backdrop-blur px-3 py-1 rounded-full border border-[#5E332E]/20 text-[#5E332E] font-bold shadow-sm flex items-center gap-1.5">
                            {activeShowcaseItem.nonVeg ? <NonVegMark /> : <VegMark />}
                            {activeShowcaseItem.category}
                          </span>
                          {activeShowcaseItem.special && (
                            <span className="text-[9px] tracking-widest uppercase bg-[#5E332E] text-[#E5E2DC] px-3 py-1 rounded-full font-bold shadow-sm">
                              ✦ Chef Pick
                            </span>
                          )}
                        </div>
                      </div>


                    <div className="space-y-3">
                      <div className="flex justify-between items-baseline border-b border-[#5E332E]/10 pb-3">
                        <h4 className="font-display text-2xl font-bold text-[#5E332E]">
                          {activeShowcaseItem.name}
                        </h4>
                      </div>

                      <p className="text-xs font-light text-[#1E1B18]/80 leading-relaxed font-body">
                        {activeShowcaseItem.desc}
                      </p>

                      {getPairingSuggestion(activeShowcaseItem) && (
                        <div className="p-2.5 rounded-xl bg-[#E5E2DC]/20 border border-[#E5E2DC]/50 text-xs text-[#5E332E] font-semibold flex items-center gap-2">
                          <span>{getPairingSuggestion(activeShowcaseItem)}</span>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {activeShowcaseItem.tags && activeShowcaseItem.tags.filter((tag) => tag.trim().toLowerCase() !== 'chef special').map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="text-[9px] tracking-wider uppercase font-semibold text-[#5E332E] bg-[#5E332E]/5 px-2 py-0.5 rounded border border-[#5E332E]/10"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <div className="p-12 text-center rounded-2xl border border-dashed border-[#5E332E]/20 text-text-muted">
                    Hover over a dish to view its details
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* ==========================================
           LIQUID LIBRARY SECTION (16 Categories - Solid Silver Birch Canvas)
           ========================================== */
        <section className="bg-[#FAF8F5] py-6 text-[#1E1B18] sm:pb-16">
          <div className="wp-container">
            <div className="mx-auto mb-6 max-w-[900px]">
              <MenuSearch
                drinks
                items={drinkItems}
                appliedQuery={liquidSearch.query}
                onApply={(query, itemId) => setLiquidSearch({ query, itemId })}
                onClear={() => setLiquidSearch({ query: '', itemId: null })}
              />
            </div>
            {visibleLiquidSections.length === 0 && <p className="mx-auto max-w-[900px] text-text-muted">No drinks match your search.</p>}
            {/* Liquid Library Menu Cards Grid */}
            <div className="w-full max-w-[900px] mx-auto flex flex-col gap-10">
              {visibleLiquidSections.map((section) => (
                <div 
                  key={section.id}
                  id={`liquid-${section.id}`}
                  className="w-full relative rounded-3xl p-6 sm:p-10 md:p-12 overflow-hidden border border-[#5E332E]/15 bg-white text-[#1E1B18] shadow-md hover:shadow-lg transition-shadow duration-300"
                >
                  <div className="relative z-10 space-y-6">
                    {/* Category Heading */}
                    <div className="border-b border-[#5E332E]/15 pb-4 flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#5E332E] block mb-1">
                          LIQUID COLLECTION
                        </span>
                        <h3 className="font-display font-extrabold tracking-wide text-2xl sm:text-3xl text-[#5E332E] uppercase">
                          {section.name}
                        </h3>
                      </div>
                      {section.items && (
                        <span className="text-[11px] font-bold px-3 py-1 bg-[#5E332E]/10 text-[#5E332E] rounded-full">
                          {section.items.length} Selections
                        </span>
                      )}
                    </div>

                    {/* Standard Items List */}
                    {section.items && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 pt-2">
                        {section.items.map((item, idx) => (
                          <div key={idx} className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#5E332E]/10 hover:border-[#5E332E]/30 transition-all text-left space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="font-display text-base font-bold text-[#5E332E]">
                                {item.name}
                              </h4>
                              {item.tag && (
                                <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 bg-[#5E332E] text-[#E5E2DC] rounded-full flex-shrink-0">
                                  {item.tag}
                                </span>
                              )}
                            </div>
                            {item.desc && (
                              <p className="text-xs font-light text-[#1E1B18]/75 leading-relaxed font-body">
                                {item.desc}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Wine Subsections List */}
                    {section.subsections && (
                      <div className="space-y-6 pt-2">
                        {section.subsections.map((sub, sIdx) => (
                          <div key={sIdx} className="space-y-3">
                            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-[#5E332E] flex items-center gap-2">
                              <span>🍷</span> {sub.title}
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {sub.items.map((item, idx) => (
                                <div key={idx} className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#5E332E]/10 hover:border-[#5E332E]/30 transition-all text-left space-y-1.5">
                                  <h5 className="font-display text-base font-bold text-[#5E332E]">
                                    {item.name}
                                  </h5>
                                  {item.desc && (
                                    <p className="text-xs font-light text-[#1E1B18]/75 leading-relaxed font-body">
                                      {item.desc}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Card Bottom Tagline */}
                    {section.tagline && (
                      <div className="pt-6 border-t border-[#5E332E]/10 text-center">
                        <p className="text-xs sm:text-sm font-medium font-body text-[#5E332E]">
                          "{section.tagline}"
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
