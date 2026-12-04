import { useId, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { VegMark, NonVegMark } from './DietaryMark'
import { matchesMenuSearch } from '../utils/menuClassification'

const PREVIEW_LIMIT = 8

export default function MenuSearch({ items, appliedQuery, onApply, onClear, drinks = false }) {
  const dialog = useRef(null)
  const input = useRef(null)
  const titleId = useId()
  const [draft, setDraft] = useState('')
  const query = draft.trim()
  const searchLabel = drinks ? 'Search drinks' : 'Search dishes'
  const itemName = drinks ? 'drink' : 'dish'
  const resultLabel = resultsCount => resultsCount === 1 ? itemName : drinks ? 'drinks' : 'dishes'
  const results = query ? items.filter((item) => matchesMenuSearch(item, query)) : []

  const openSearch = () => {
    setDraft(appliedQuery)
    dialog.current.showModal()
    input.current.focus()
  }

  const applySearch = (text, dishId = null) => {
    onApply(text, dishId)
    dialog.current.close()
  }

  return (
    <>
      <div className="flex max-w-xl flex-wrap items-center gap-2">
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={openSearch}
          className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-xl border border-control-border bg-white px-4 text-left text-base text-brochure-ink hover:bg-brochure-cream"
        >
          <Search className="size-5 shrink-0" aria-hidden="true" />
          <span className="truncate">{appliedQuery ? `Search: ${appliedQuery}` : searchLabel}</span>
        </button>
        {appliedQuery && (
          <button type="button" onClick={onClear} className="min-h-11 rounded-lg px-3 text-sm font-semibold text-brochure-ink underline underline-offset-4">
            Clear search
          </button>
        )}
      </div>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onKeyDown={(event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          dialog.current.close()
        }}
        className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto overscroll-contain rounded-2xl border border-control-border bg-[#FAF8F5] p-0 text-brochure-ink shadow-2xl backdrop:bg-black/70"
      >
        <div className="p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between gap-4">
            <h2 id={titleId} className="font-display text-xl font-bold">{drinks ? 'Search Liquid Library' : 'Search the food menu'}</h2>
            <button type="button" aria-label="Close search" onClick={() => dialog.current.close()} className="grid size-11 shrink-0 place-items-center rounded-lg border border-control-border hover:bg-brochure-cream">
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          <form role="search" onSubmit={(event) => {
            event.preventDefault()
            if (results.length) applySearch(query)
          }}>
            <input
              ref={input}
              type="search"
              aria-label={searchLabel}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={`Search by ${itemName} or ingredient`}
              className="wp-form-input"
              maxLength={100}
            />
            <p role="status" className="my-3 text-sm text-text-muted">
              {query ? `${results.length} ${resultLabel(results.length)} found` : `Type a ${itemName} name or an ingredient to see results.`}
            </p>
            {results.length > 0 && (
              <>
                <ul className="divide-y divide-brochure-red/20 border-y border-brochure-red/20">
                  {results.slice(0, PREVIEW_LIMIT).map((item) => (
                    <li key={item.id}>
                      <button type="button" onClick={() => applySearch(item.name, item.id)} className="flex min-h-12 w-full items-center gap-3 px-2 py-2 text-left hover:bg-brochure-cream">
                        {!drinks && (item.nonVeg ? <NonVegMark /> : <VegMark />)}
                        <span className="min-w-0 break-words">
                          <span className="block text-sm font-semibold">{item.name}</span>
                          <span className="block text-xs text-text-muted">{item.mappedCategory}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <button type="submit" className="mt-4 min-h-11 w-full rounded-lg bg-brochure-red px-4 text-sm font-semibold text-brochure-cream hover:bg-brochure-ink">
                  Show {results.length === 1 ? 'result' : `all ${results.length} results`}
                </button>
              </>
            )}
          </form>
        </div>
      </dialog>
    </>
  )
}
