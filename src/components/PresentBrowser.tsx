import { useEffect, useRef, useState } from 'react'
import { useApi, type Product } from '../lib/api.ts'
import { useSite } from '../lib/site-context.ts'
import PriceTag from './PriceTag.tsx'

type Picked = { category: string[]; occasion: string[]; flower: string[]; color: string[]; count: string[]; price: string[] }
const none: Picked = { category: [], occasion: [], flower: [], color: [], count: [], price: [] }

const round = 'flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-white/40 px-4 py-2 font-bold text-white hover:bg-white/15'

const Icon = ({ d }: { d: string }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0">
    <path d={d} />
  </svg>
)

/** The side panel behind the presentation's burger button: the other arrangements as cards, with filters and search. */
export default function PresentBrowser({ currentId, onPick, onClose }: { currentId?: number; onPick: (id: number) => void; onClose: () => void }) {
  const { options } = useSite()
  const ref = useRef<HTMLDialogElement>(null)
  const [picked, setPicked] = useState<Picked>(none)
  const [showFilters, setShowFilters] = useState(false)
  // Only one filter's choices are open at a time, so the panel stays small.
  const [openKey, setOpenKey] = useState<keyof Picked | null>(null)
  const [showSearch, setShowSearch] = useState(false)
  const [text, setText] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])
  // Wait for a pause in typing before searching.
  useEffect(() => {
    const t = setTimeout(() => setSearch(text.trim()), 300)
    return () => clearTimeout(t)
  }, [text])

  const params = new URLSearchParams(Object.entries(picked).filter(([, v]) => v.length).map(([k, v]) => [k, v.join(',')]))
  if (search) params.set('q', search)
  const { data, error } = useApi<Product[]>(`/products?${params}`)
  const others = data?.filter((p) => p.id !== currentId)
  const active = Object.values(picked).reduce((total, v) => total + v.length, 0)

  const named = (list: { id: number; name: string }[]) => list.map((o) => ({ id: String(o.id), label: o.name }))
  const filters: { key: keyof Picked; title: string; items: { id: string; label: string }[] }[] = [
    { key: 'category', title: 'Category', items: named(options.categories) },
    { key: 'occasion', title: 'Occasion', items: named(options.occasions) },
    { key: 'flower', title: 'Flower type', items: named(options.flowerTypes) },
    { key: 'color', title: 'Color', items: named(options.colors) },
    { key: 'count', title: 'Number of flowers', items: named(options.flowerCounts) },
    { key: 'price', title: 'Price', items: options.priceRanges },
  ]

  const toggle = (key: keyof Picked, id: string) =>
    setPicked((all) => ({ ...all, [key]: all[key].includes(id) ? all[key].filter((v) => v !== id) : [...all[key], id] }))
  const open = filters.find((f) => f.key === openKey)

  return (
    <dialog
      ref={ref}
      aria-label="Other arrangements"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-0 ml-auto h-dvh max-h-none w-[min(100vw,44rem)] max-w-none border-0 bg-[radial-gradient(circle_at_30%_10%,#3b8f87,#4c7f6b_70%)] p-0 text-white backdrop:bg-black/50"
    >
      <div className="flex h-full flex-col gap-3 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="m-0 font-serif text-[1.6rem] font-normal text-white">Other arrangements</h2>
          <button type="button" aria-label="Close" className={round} onClick={onClose}><Icon d="M6 6l12 12M18 6L6 18" /></button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" aria-expanded={showFilters} className={round} onClick={() => setShowFilters((v) => !v)}>
            <Icon d="M3 5h18M7 12h10M10 19h4" />
            Filters
            {active > 0 && <span className="grid min-w-6 place-items-center rounded-full bg-white px-1.5 text-[.8rem] text-leaf">{active}</span>}
          </button>
          <button
            type="button"
            aria-expanded={showSearch}
            aria-label="Search"
            className={round}
            onClick={() => {
              // Closing the box also clears it, so nothing stays filtered out of sight.
              if (showSearch) { setText(''); setSearch('') }
              setShowSearch((v) => !v)
            }}
          >
            <Icon d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5" />
          </button>
          {showSearch && (
            <input type="search" autoFocus placeholder="Search arrangements" aria-label="Search arrangements" maxLength={100} value={text} onChange={(e) => setText(e.target.value)} className="min-w-0 flex-1 basis-40 rounded-full bg-white px-4 py-2 text-ink" />
          )}
        </div>

        {showFilters && (
          <div className="rounded-xl border border-white/20 bg-white/10 p-3">
            <div className="flex flex-wrap gap-2">
              {filters.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  aria-expanded={openKey === f.key}
                  onClick={() => setOpenKey((k) => (k === f.key ? null : f.key))}
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-[.85rem] font-bold ${openKey === f.key ? 'bg-white text-leaf' : 'border border-white/40 text-white hover:bg-white/15'}`}
                >
                  {f.title}{picked[f.key].length > 0 && ` (${picked[f.key].length})`} ▾
                </button>
              ))}
            </div>
            {open && (
              <fieldset className="m-0 mt-2 grid max-h-40 grid-cols-2 gap-x-3 overflow-y-auto rounded-lg border-0 bg-white p-3 text-[.9rem] text-ink sm:grid-cols-3">
                <legend className="sr-only">{open.title}</legend>
                {open.items.length === 0 && <p className="m-0 text-stone">No choices yet.</p>}
                {open.items.map((i) => (
                  <label key={i.id} className="flex cursor-pointer items-center gap-2 py-1">
                    <input type="checkbox" className="accent-leaf" checked={picked[open.key].includes(i.id)} onChange={() => toggle(open.key, i.id)} />
                    {i.label}
                  </label>
                ))}
              </fieldset>
            )}
            {active > 0 && <button type="button" className="mt-2 ml-auto block cursor-pointer text-[.85rem] font-bold underline" onClick={() => setPicked(none)}>Clear filters</button>}
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto">
          {error && <p role="alert">{error}</p>}
          {!data && !error && <p role="status" className="text-white/70">Loading…</p>}
          {others?.length === 0 && <p className="text-white/70">No other arrangements match. Try another search or filter.</p>}
          <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 sm:grid-cols-5">
            {others?.map((p) => (
              <li key={p.id} className="min-w-0">
                <button type="button" onClick={() => onPick(p.id)} className="flex h-full w-full cursor-pointer flex-col rounded-xl border-2 border-transparent bg-white p-1.5 text-left text-ink hover:border-[#a5d9be] focus-visible:border-[#a5d9be]">
                  {p.image ? (
                    <img src={p.image} alt="" loading="lazy" className="aspect-[4/5] w-full rounded-lg object-cover" />
                  ) : (
                    <span className="grid aspect-[4/5] w-full place-items-center rounded-lg bg-leaf-tint text-[.8rem] text-stone">No photo yet</span>
                  )}
                  <span className="mt-1.5 line-clamp-2 text-[.8rem] font-bold leading-snug">{p.name}</span>
                  <span className="block text-[.8rem] font-bold text-leaf"><PriceTag price={p.price} salePrice={p.salePrice} />{p.available === false && ' · Not available'}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </dialog>
  )
}
