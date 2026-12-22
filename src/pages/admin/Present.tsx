import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApi, type Product } from '../../lib/api.ts'
import { formatPrice } from '../../lib/format.ts'
import { useSite } from '../../lib/site-context.ts'

export default function Present() {
  const { options } = useSite()
  const [occasion, setOccasion] = useState('')
  const [index, setIndex] = useState(0)
  const { data: products, error } = useApi<Product[]>(`/products?occasion=${encodeURIComponent(occasion)}`)
  const count = products?.length ?? 0
  const p = count ? products![index % count] : undefined
  const step = (by: number) => setIndex((i) => (count ? (i + by + count) % count : 0))

  return (
    <div className="grid min-h-screen grid-rows-[auto_1fr_auto] gap-4 bg-[#1d1519] p-6 text-white">
      <header className="flex items-end justify-between gap-4">
        <Link to="/admin" className="btn btn-ghost btn-light">Exit presentation</Link>
        <label className="field">Show
          <select className="max-w-[260px]" value={occasion} onChange={(e) => { setOccasion(e.target.value); setIndex(0) }}>
            <option value="">All arrangements</option>
            {options.occasions.map((o) => <option key={o.slug} value={o.slug}>{o.name}</option>)}
          </select>
        </label>
      </header>
      {error && <p role="alert">{error}</p>}
      {p ? (
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          {p.image ? (
            <img src={p.image} alt={p.name} className="aspect-square max-h-[62vh] w-full rounded-xs object-cover" />
          ) : (
            <div className="ph aspect-square max-h-[62vh]">No photo yet</div>
          )}
          <div>
            <h1>{p.name}</h1>
            <p className="mb-[.5em] text-[1.6rem] font-bold text-[#f6c9dc]">{formatPrice(p.price)}</p>
            <p>{[p.flowers !== null && `${p.flowers} flowers`, p.categories.join(', ')].filter(Boolean).join('. ')}</p>
            <p className="text-white/60">{(index % count) + 1} of {count}</p>
          </div>
        </div>
      ) : (
        <p className="self-center text-center text-white/70">{products ? 'No arrangements to show yet.' : 'Loading…'}</p>
      )}
      <footer className="flex items-end justify-between gap-4">
        <button type="button" className="btn btn-ghost btn-light" onClick={() => step(-1)} disabled={count < 2}>Previous</button>
        <button type="button" className="btn" onClick={() => step(1)} disabled={count < 2}>Next</button>
      </footer>
    </div>
  )
}
