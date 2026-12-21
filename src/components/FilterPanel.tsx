import { categories, colors, flowerCounts, flowerTypes, occasions, priceRanges } from '../data/sample.ts'

function Group({ title, items }: { title: string; items: string[] }) {
  return (
    <fieldset className="border-t border-line py-3">
      <legend className="pr-2 font-bold">{title}</legend>
      {items.map((i) => (
        <label key={i} className="block py-0.5"><input type="checkbox" /> {i}</label>
      ))}
    </fieldset>
  )
}

export default function FilterPanel() {
  return (
    <form aria-label="Filters" className="rounded-xl border border-line bg-white p-4">
      <label className="field">Search<input type="search" placeholder="Search arrangements" /></label>
      <Group title="Category" items={categories} />
      <Group title="Occasion" items={occasions.map((o) => o.name)} />
      <Group title="Number of flowers" items={flowerCounts} />
      <Group title="Flower type" items={flowerTypes} />
      <Group title="Color" items={colors} />
      <Group title="Price range" items={priceRanges} />
      <button type="button" className="btn btn-ghost">Clear filters</button>
    </form>
  )
}
