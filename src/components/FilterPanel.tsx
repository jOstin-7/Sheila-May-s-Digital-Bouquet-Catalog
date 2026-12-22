import { useState } from 'react'
import { categories, colors, flowerCounts, flowerTypes, occasions, priceRanges } from '../data/sample.ts'

function Group({ title, items, defaultOpen = false }: { title: string; items: string[]; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  const id = `filter-${title.toLowerCase().replace(/\s+/g, '-')}`
  return (
    <fieldset className="filter-group m-0 min-w-0 border-0 border-t border-line p-0" data-open={open}>
      <legend className="sr-only">{title}</legend>
      <button
        type="button"
        className="filter-toggle"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        <span>{title}</span>
        <svg className="filter-chevron" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div id={id} className="filter-body" inert={!open}>
        <div className="filter-body-inner">
          {items.map((i) => (
            <label key={i} className="block py-0.5"><input type="checkbox" /> {i}</label>
          ))}
        </div>
      </div>
    </fieldset>
  )
}

// `occasion` is set when the visitor arrived from an occasion link. It is already applied
// as the filter, so the Occasion group is hidden instead of asking again.
export default function FilterPanel({ occasion }: { occasion?: { slug: string; name: string } }) {
  return (
    <form aria-label="Filters" className="rounded-xl border border-line bg-white p-4">
      <label className="field mb-3">Search<input type="search" placeholder="Search arrangements" /></label>
      <Group title="Category" items={categories} defaultOpen />
      {!occasion && <Group title="Occasion" items={occasions.map((o) => o.name)} defaultOpen />}
      <Group title="Number of flowers" items={flowerCounts} />
      <Group title="Flower type" items={flowerTypes} />
      <Group title="Color" items={colors} />
      <Group title="Price range" items={priceRanges} />
      <button type="button" className="btn btn-ghost mt-3">Clear filters</button>
    </form>
  )
}
