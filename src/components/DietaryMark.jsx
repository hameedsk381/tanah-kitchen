function DietaryMark({ nonVegetarian = false }) {
  const label = nonVegetarian ? 'Non-vegetarian' : 'Vegetarian'
  const color = nonVegetarian ? 'text-red-800' : 'text-emerald-800'

  return (
    <span role="img" aria-label={label} title={label} className={`inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded border border-current bg-white px-0.5 text-[10px] font-bold leading-none ${color}`}>
      {nonVegetarian ? 'NV' : 'V'}
    </span>
  )
}

export function VegMark() {
  return <DietaryMark />
}

export function NonVegMark() {
  return <DietaryMark nonVegetarian />
}
