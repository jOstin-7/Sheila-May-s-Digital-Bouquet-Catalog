import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSite } from '../lib/site-context.ts'

type Item = { id: string; label: string }

function Group({
  title,
  param,
  items,
  defaultOpen = false,
}: {
  title: string
  param: string
  items: Item[]
  defaultOpen?: boolean
}) {
  const [params, setParams] = useSearchParams()
  const selected = params.getAll(param)
  const [open, setOpen] = useState(defaultOpen || selected.length > 0)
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
        onClick={() => setOpen((o) => !o)}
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

// `occasion` is set when the visitor arrived from an occasion link. It is already applied
// as the filter, so the Occasion group is hidden instead of asking again.
export default function FilterPanel({ occasion }: { occasion?: { name: string } }) {
  const { options, error } = useSite()
  const [params, setParams] = useSearchParams()
  const urlQuery = params.get('q') ?? ''
  const [text, setText] = useState(urlQuery)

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
    <form aria-label="Filters" className="rounded-xl border border-line bg-white p-4" onSubmit={(e) => e.preventDefault()}>
      <label className="field mb-3">
        Search
        <input type="search" placeholder="Search arrangements" value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      {error && (
        <p role="alert" className="mb-3 rounded-lg bg-[#fdecea] p-2 text-[.85rem] text-[#b42318]">
          The filter choices could not be loaded: {error}
        </p>
      )}
      <Group title="Category" param="category" items={names(options.categories)} defaultOpen />
      {!occasion && <Group title="Occasion" param="occasion" items={names(options.occasions)} defaultOpen />}
      <Group title="Number of flowers" param="count" items={names(options.flowerCounts)} defaultOpen />
      <Group title="Flower type" param="flower" items={names(options.flowerTypes)} defaultOpen />
      <Group title="Color" param="color" items={names(options.colors)} defaultOpen />
      <Group title="Price range" param="price" items={options.priceRanges} defaultOpen />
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
  )
}
