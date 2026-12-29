import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import FloatingPetals from '../../components/FloatingPetals.tsx'
import PresentBrowser from '../../components/PresentBrowser.tsx'
import ZoomImage from '../../components/ZoomImage.tsx'
import { useApi, type Product, type ProductDetail } from '../../lib/api.ts'
import { useSite } from '../../lib/site-context.ts'
import PriceTag from '../../components/PriceTag.tsx'

export default function Present() {
  const { options } = useSite()
  const [occasion, setOccasion] = useState('')
  // The arrangement on screen is remembered by its id, so one picked from the side panel can be jumped to.
  const [currentId, setCurrentId] = useState<number | null>(null)
  const [browsing, setBrowsing] = useState(false)
  const { data: products, error } = useApi<Product[]>(`/products?occasion=${encodeURIComponent(occasion)}`)
  const count = products?.length ?? 0
  const index = Math.max(0, products?.findIndex((x) => x.id === currentId) ?? 0)
  const p = products?.[index]
  // The list only carries each arrangement's main photo, so the full set is fetched for the one on screen.
  const { data: detail } = useApi<ProductDetail>(p ? `/products/${p.id}` : null)
  const [shot, setShot] = useState(0)
  const step = (by: number) => {
    if (!count) return
    setCurrentId(products![(index + by + count) % count].id)
    setShot(0)
  }
  function pick(id: number) {
    // If the current occasion does not include it, show all arrangements instead.
    if (!products?.some((x) => x.id === id)) setOccasion('')
    setCurrentId(id)
    setShot(0)
    setBrowsing(false)
  }
  const navigate = useNavigate()

  // Arrow keys move through the arrangements and Escape leaves, so nobody has to reach for the mouse while presenting.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // While the side panel is open, the keys belong to it (it closes itself on Escape).
      if (browsing || e.target instanceof HTMLSelectElement) return
      if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
      else if (e.key === 'Escape') navigate('/admin')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const photos = detail?.pictures.length ? detail.pictures.map((x) => x.src) : p?.image ? [p.image] : []
  const photo = photos[Math.min(shot, photos.length - 1)]

  return (
    <div className="fixed inset-0 grid grid-cols-1 grid-rows-[42%_1fr] overflow-hidden lg:grid-cols-2 lg:grid-rows-1">
      {/* Like the home page hero: the photo fills its half edge to edge, and a gradient melts it into the green side. */}
      <section aria-label="Photos" className="relative min-h-0 overflow-hidden bg-[linear-gradient(160deg,#F6C9DC,#E4F1EA)]">
        {photo ? (
          <ZoomImage key={photo} src={photo} alt={p?.name ?? ''} className="absolute inset-0 size-full" />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-[.9rem] text-stone">{p ? 'No photo yet' : ''}</div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity peer-aria-pressed:opacity-0 bg-linear-to-t from-[#436659] via-[#436659]/30 via-25% to-transparent to-55% lg:bg-linear-to-l lg:via-[#436659]/35 lg:via-15% lg:to-40%"
        />
        {photos.length > 1 && (
          <ul className="absolute inset-x-0 bottom-4 z-10 m-0 flex list-none flex-wrap justify-center gap-2.5 p-0 lg:bottom-6 lg:pr-16" aria-label="Choose a photo">
            {photos.map((src, i) => (
              <li key={src}>
                <button
                  type="button"
                  aria-label={`Show photo ${i + 1} of ${photos.length}`}
                  aria-pressed={src === photo}
                  onClick={() => setShot(i)}
                  className={`block size-14 cursor-pointer overflow-hidden rounded-xl border-2 p-0 transition ${src === photo ? 'scale-110 border-white shadow-lg' : 'border-white/50 opacity-75 hover:opacity-100'}`}
                >
                  <img src={src} alt="" loading="lazy" className="size-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="relative isolate grid min-h-0 grid-rows-[auto_1fr_auto] gap-4 overflow-hidden bg-[radial-gradient(circle_at_30%_20%,#3b8f87,#4c7f6b_70%)] p-4 text-white sm:p-6 [&>:not(.pointer-events-none)]:relative [&>:not(.pointer-events-none)]:z-10">
        <FloatingPetals />
        <header className="flex items-end justify-between gap-4">
          <Link to="/admin" className="btn btn-ghost btn-light rounded-full">Exit presentation</Link>
          <div className="flex items-end gap-2">
          <label className="field">Show
            <select className="max-w-[260px] rounded-xl px-4 py-2.5 text-ink" value={occasion} onChange={(e) => { setOccasion(e.target.value); setCurrentId(null); setShot(0) }}>
              <option value="">All arrangements</option>
              {options.occasions.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </label>
          <button type="button" aria-label="Browse other arrangements" title="Browse other arrangements" aria-haspopup="dialog" className="btn btn-ghost btn-light rounded-full" onClick={() => setBrowsing(true)}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 5h14M3 10h14M3 15h14" /></svg>
          </button>
          </div>
        </header>
        {error && <p role="alert">{error}</p>}
        {p ? (
          <div className="self-center">
            <h1 data-preview className="mb-3 font-serif text-[length:clamp(2.2rem,4vw,4.2rem)] leading-[1.05] font-normal tracking-[-.01em]">{p.name}</h1>
            <p className="mb-[.5em] font-serif text-[clamp(1.8rem,2.6vw,2.6rem)] text-[#f6c9dc] italic"><PriceTag price={p.price} salePrice={p.salePrice} /></p>
            <p>{[p.flowers !== null && `${p.flowers} flowers`, p.categories.join(', ')].filter(Boolean).join('. ')}</p>
            <p className="text-white/60">{index + 1} of {count}</p>
          </div>
        ) : (
          <p className="self-center text-center text-white/70">{products ? 'No arrangements to show yet.' : 'Loading…'}</p>
        )}
        <footer className="flex items-end justify-between gap-4">
          <button type="button" className="btn btn-ghost btn-light rounded-full" onClick={() => step(-1)} disabled={count < 2}>Previous</button>
          <button type="button" className="btn btn-leaf rounded-full" onClick={() => step(1)} disabled={count < 2}>Next</button>
        </footer>
      </div>
      {browsing && <PresentBrowser currentId={p?.id} onPick={pick} onClose={() => setBrowsing(false)} />}
    </div>
  )
}
