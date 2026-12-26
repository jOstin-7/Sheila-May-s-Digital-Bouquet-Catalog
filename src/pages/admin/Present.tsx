import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import FloatingPetals from '../../components/FloatingPetals.tsx'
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
  const navigate = useNavigate()

  // Arrow keys move through the arrangements and Escape leaves, so nobody has to reach for the mouse while presenting.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLSelectElement) return
      if (e.key === 'ArrowRight') setIndex((i) => (count ? (i + 1) % count : 0))
      else if (e.key === 'ArrowLeft') setIndex((i) => (count ? (i - 1 + count) % count : 0))
      else if (e.key === 'Escape') navigate('/admin')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [count, navigate])

  return (
    <div className="relative isolate grid min-h-svh grid-rows-[auto_1fr_auto] gap-4 overflow-hidden bg-[radial-gradient(circle_at_30%_20%,#2a6b50,#14402f_70%)] p-4 text-white sm:p-6 [&>:not(.pointer-events-none)]:relative [&>:not(.pointer-events-none)]:z-10">
      <FloatingPetals />
      <header className="flex items-end justify-between gap-4">
        <Link to="/admin" className="btn btn-ghost btn-light rounded-full">Exit presentation</Link>
        <label className="field">Show
          <select className="max-w-[260px] rounded-xl px-4 py-2.5 text-ink" value={occasion} onChange={(e) => { setOccasion(e.target.value); setIndex(0) }}>
            <option value="">All arrangements</option>
            {options.occasions.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        </label>
      </header>
      {error && <p role="alert">{error}</p>}
      {p ? (
        <div className="grid min-h-0 grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-14">
          {p.image ? (
            <img src={p.image} alt={p.name} className="aspect-[4/5] h-[56svh] w-auto max-w-full justify-self-center rounded-t-[999px] rounded-b-[28px] border border-white/40 object-cover shadow-[0_28px_50px_-12px_rgba(0,0,0,.5)] outline outline-1 outline-offset-4 outline-white/25 lg:h-[calc(100svh-12rem)]" />
          ) : (
            <div className="ph aspect-[4/5] h-[56svh] w-auto max-w-full justify-self-center rounded-t-[999px] rounded-b-[28px] lg:h-[calc(100svh-12rem)]">No photo yet</div>
          )}
          <div>
            <h1 data-preview className="mb-3 font-serif text-[length:clamp(2.2rem,4.6vw,4.6rem)] leading-[1.05] font-normal tracking-[-.01em]">{p.name}</h1>
            <p className="mb-[.5em] font-serif text-[clamp(1.8rem,2.6vw,2.6rem)] text-[#f6c9dc] italic">{formatPrice(p.price)}</p>
            <p>{[p.flowers !== null && `${p.flowers} flowers`, p.categories.join(', ')].filter(Boolean).join('. ')}</p>
            <p className="text-white/60">{(index % count) + 1} of {count}</p>
          </div>
        </div>
      ) : (
        <p className="self-center text-center text-white/70">{products ? 'No arrangements to show yet.' : 'Loading…'}</p>
      )}
      <footer className="flex items-end justify-between gap-4">
        <button type="button" className="btn btn-ghost btn-light rounded-full" onClick={() => step(-1)} disabled={count < 2}>Previous</button>
        <button type="button" className="btn btn-leaf rounded-full" onClick={() => step(1)} disabled={count < 2}>Next</button>
      </footer>
    </div>
  )
}
