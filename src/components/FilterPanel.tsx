import { categories, colors, flowerCounts, flowerTypes, occasions, priceRanges } from '../data/sample.ts'

function Group({ title, items }: { title: string; items: string[] }) {
  return (
    <fieldset>
      <legend>{title}</legend>
      {items.map((i) => (
        <label key={i}><input type="checkbox" /> {i}</label>
      ))}
    </fieldset>
  )
}

export default function FilterPanel() {
  return (
    <form className="filters" aria-label="Filters">
      <label className="f">Search<input type="search" placeholder="Search arrangements" /></label>
      <Group title="Category" items={categories} />
      <Group title="Occasion" items={occasions.map((o) => o.name)} />
      <Group title="Number of flowers" items={flowerCounts} />
      <Group title="Flower type" items={flowerTypes} />
      <Group title="Color" items={colors} />
      <Group title="Price range" items={priceRanges} />
      <button type="button" className="btn ghost">Clear filters</button>
    </form>
  )
}
