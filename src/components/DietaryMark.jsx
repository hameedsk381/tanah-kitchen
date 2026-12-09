function DietaryMark({ nonVegetarian = false }) {
  const label = nonVegetarian ? 'Non-vegetarian' : 'Vegetarian'
  const border = nonVegetarian ? 'border-rose-700' : 'border-emerald-600'
  const dot = nonVegetarian ? 'bg-rose-700' : 'bg-emerald-600'

  return (
    <span role="img" aria-label={label} title={label} className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border-2 bg-white ${border}`}>
      <span className={`block h-2 w-2 rounded-full ${dot}`} />
    </span>
  )
}

export function VegMark() {
  return <DietaryMark />
}

export function NonVegMark() {
  return <DietaryMark nonVegetarian />
}
