import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSite } from '../lib/site-context.ts'

type Item = { id: string; label: string }

function Group({
  title,
  param,
  items,
  startOpen = false,
}: {
  title: string
  param: string
  items: Item[]
  startOpen?: boolean
}) {
  const [params, setParams] = useSearchParams()
  const selected = params.getAll(param)
  // Open to begin with for the top groups, and for any group the address already has a choice from.
  const [hadChoice] = useState(selected.length > 0)
  // Until the visitor opens or closes it themselves.
  const [toggled, setToggled] = useState<boolean | null>(null)
  const open = toggled ?? (startOpen || hadChoice)
  const id = `filter-${title.toLowerCase().replace(/\s+/g, '-')}`

  const toggle = (id: string) => {
    const next = new URLSearchParams(params)
    next.delete(param)
    const values = selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]
    values.forEach((v) => next.append(param, v))
    setParams(next, { replace: true })
  }

  return (
    <fieldset className="filter-group m-0 min-w-0 border-0 border-t border-line p-0" data-open={open}>
      <legend className="sr-only">{title}</legend>
      <button
        type="button"
        className="filter-toggle"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setToggled(!open)}
      >
        <span>{title}</span>
        <svg className="filter-chevron" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div id={id} className="filter-body" inert={!open}>
        <div className="filter-body-inner">
          {items.length === 0 && <p className="py-1 text-[.85rem] text-stone">No choices yet.</p>}
          {items.map((i) => (
            <label key={i.id} className="block py-0.5">
              <input type="checkbox" checked={selected.includes(i.id)} onChange={() => toggle(i.id)} /> {i.label}
            </label>
          ))}
        </div>
      </div>
    </fieldset>
  )
}

// `occasion` is set when one occasion is picked. The flower types then start open.
export default function FilterPanel({ occasion }: { occasion?: { name: string } }) {
  const { options, error } = useSite()
  const [params, setParams] = useSearchParams()
  const urlQuery = params.get('q') ?? ''
  const [text, setText] = useState(urlQuery)
  // On phones and tablets the filters sit behind a burger button. From 860px up they are always shown.
  const [menuOpen, setMenuOpen] = useState(false)
  const active = [...params.keys()].length

  const availableOnly = params.get('available') === '1'
  const toggleAvailable = () => {
    const next = new URLSearchParams(params)
    if (availableOnly) next.delete('available')
    else next.set('available', '1')
    setParams(next, { replace: true })
  }

  // Wait for a pause in typing before searching.
  useEffect(() => {
    const t = setTimeout(() => {
      if (text.trim() === urlQuery) return
      const next = new URLSearchParams(params)
      if (text.trim()) next.set('q', text.trim())
      else next.delete('q')
      setParams(next, { replace: true })
    }, 300)
    return () => clearTimeout(t)
  }, [text, urlQuery, params, setParams])

  const names = (list: { id: number; name: string }[]) => list.map((o) => ({ id: String(o.id), label: o.name }))

  return (
    <div className="min-w-0">
      <button
        type="button"
        className="flex w-full cursor-pointer items-center gap-3 rounded-full border border-magenta/35 bg-white px-4 py-2.5 font-bold text-ink transition-[background-color,color] duration-200 hover:bg-blush hover:text-magenta lg:hidden"
        aria-expanded={menuOpen}
        aria-controls="filters-form"
        onClick={() => setMenuOpen((o) => !o)}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className="flex-none text-magenta">
          {menuOpen ? (
            <path d="M4 4l12 12M16 4L4 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          ) : (
            <path d="M3 5h14M3 10h14M3 15h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          )}
        </svg>
        <span className="mr-auto">Filters</span>
        {active > 0 && <span className="grid min-w-6 place-items-center rounded-full bg-magenta px-1.5 text-[.8rem] text-white">{active}</span>}
      </button>
    <form
      id="filters-form"
      aria-label="Filters"
      className={`mt-2 rounded-xl border border-line bg-white p-4 lg:mt-0 lg:block ${menuOpen ? 'block' : 'hidden'}`}
      onSubmit={(e) => e.preventDefault()}
    >
      <label className="field mb-3">
        Search
        <input type="search" placeholder="Search arrangements" value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      {error && (
        <p role="alert" className="mb-3 rounded-lg bg-[#fdecea] p-2 text-[.85rem] text-[#b42318]">
          The filter choices could not be loaded: {error}
        </p>
      )}
      <label className="mb-3 flex cursor-pointer items-center gap-2 rounded-lg bg-leaf-tint px-3 py-2 font-bold text-leaf">
        <input type="checkbox" checked={availableOnly} onChange={toggleAvailable} />
        Available only
      </label>
      <Group startOpen title="Category" param="category" items={names(options.categories)} />
      <Group startOpen title="Occasion" param="occasion" items={names(options.occasions)} />
      <Group startOpen title="Number of flowers" param="count" items={names(options.flowerCounts)} />
      <Group startOpen={Boolean(occasion)} title="Flower type" param="flower" items={names(options.flowerTypes)} />
      <Group title="Color" param="color" items={names(options.colors)} />
      <Group title="Price range" param="price" items={options.priceRanges} />
      <button
        type="button"
        className="btn btn-ghost mt-3"
        onClick={() => {
          setText('')
          setParams(new URLSearchParams(), { replace: true })
        }}
      >
        Clear filters
      </button>
    </form>
    </div>
  )
}
