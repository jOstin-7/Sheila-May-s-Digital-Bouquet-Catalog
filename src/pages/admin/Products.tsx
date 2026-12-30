import ScrollHints from '../../components/ScrollHints.tsx'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useConfirm } from '../../components/ConfirmModal.tsx'
import ColumnFilter from '../../components/ColumnFilter.tsx'
import PageLinkButton from '../../components/PageLinkButton.tsx'
import PanelTag from '../../components/PanelTag.tsx'
import Thumb from '../../components/Thumb.tsx'
import { api, errorMessage, useApi, type Option, type Product } from '../../lib/api.ts'
import { useSite } from '../../lib/site-context.ts'
import PriceTag from '../../components/PriceTag.tsx'

const pillBtn = 'cursor-pointer rounded-full border border-leaf-dark bg-leaf-dark px-3.5 py-1 text-[.85rem] font-bold text-white hover:bg-leaf'
const pillDanger = 'cursor-pointer rounded-full border border-[#b42318] bg-[#b42318] px-3.5 py-1 text-[.85rem] font-bold text-white hover:bg-[#8f1c13]'

type Row = Product & { occasions: string[]; flowerTypes: string[]; colors: string[] }

type Picked = { categories: string[]; occasions: string[]; flowerTypes: string[]; colors: string[]; counts: string[]; prices: string[] }
const none: Picked = { categories: [], occasions: [], flowerTypes: [], colors: [], counts: [], prices: [] }

/** The same price ranges as the public catalog. A price of "Sold" is in none of them. */
function inRange(id: string, price: string) {
  if (!/^\d+(\.\d{1,2})?$/.test(price)) return false
  const n = Number(price)
  if (id === 'under-500') return n < 500
  if (id === '500-1000') return n >= 500 && n <= 1000
  if (id === '1000-2000') return n > 1000 && n <= 2000
  return n > 2000
}

/** The staff list of arrangements. Each column heading filters it. (The page's address still ends in /products.) */
export default function Products() {
  const { options, reload: reloadSite } = useSite()
  const navigate = useNavigate()
  const [ask, confirmDialog] = useConfirm()
  const [name, setName] = useState('')
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<Picked>(none)
  const [actionError, setActionError] = useState('')
  const { data, error, reload } = useApi<Row[]>('/admin/products')

  // Within one column any ticked choice counts. Different columns must all match.
  const search = name.trim().toLowerCase()
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const matches = (p: Row) => {
    const text = [p.name, ...p.categories, ...p.occasions, ...p.flowerTypes, ...p.colors].join(' ').toLowerCase()
    return words.every((w) => text.includes(w))
  }
  const any = (chosen: string[], has: (c: string) => boolean) => !chosen.length || chosen.some(has)
  const shown = data?.filter(
    (p) =>
      matches(p) &&
      p.name.toLowerCase().includes(search) &&
      any(picked.categories, (c) => p.categories.includes(c)) &&
      any(picked.occasions, (c) => p.occasions.includes(c)) &&
      any(picked.flowerTypes, (c) => p.flowerTypes.includes(c)) &&
      any(picked.colors, (c) => p.colors.includes(c)) &&
      any(picked.counts, (id) => options.flowerCounts.some((g) => String(g.id) === id && p.flowers !== null && p.flowers >= g.min && (g.max === null || p.flowers <= g.max))) &&
      any(picked.prices, (id) => inRange(id, p.salePrice ?? p.price)),
  )

  const named = (items: Option[]) => items.map((o) => ({ value: o.name, label: o.name }))
  const columns: { key: keyof Picked; title: string; choices: { value: string; label: string }[] }[] = [
    { key: 'categories', title: 'Categories', choices: named(options.categories) },
    { key: 'occasions', title: 'Occasions', choices: named(options.occasions) },
    { key: 'flowerTypes', title: 'Flower types', choices: named(options.flowerTypes) },
    { key: 'colors', title: 'Colors', choices: named(options.colors) },
    { key: 'counts', title: 'Flowers', choices: options.flowerCounts.map((g) => ({ value: String(g.id), label: g.name })) },
    { key: 'prices', title: 'Price', choices: options.priceRanges.map((r) => ({ value: r.id, label: r.label })) },
  ]
  const toggle = (key: keyof Picked, value: string) =>
    setPicked((all) => ({ ...all, [key]: all[key].includes(value) ? all[key].filter((v) => v !== value) : [...all[key], value] }))
  const chips = columns.flatMap((c) => c.choices.filter((x) => picked[c.key].includes(x.value)).map((x) => ({ key: c.key, ...x })))
  const filtered = words.length > 0 || search !== '' || chips.length > 0

  function clearFilters() {
    setName('')
    setQuery('')
    setPicked(none)
  }

  async function setAvailable(path: string, available: boolean) {
    setActionError('')
    try {
      await api.put(`/admin/${path}/availability`, { available })
      reload()
      reloadSite()
    } catch (err) {
      setActionError(errorMessage(err))
    }
  }

  async function toggleFlower(f: Option) {
    const out = f.available !== false
    if (out) {
      const ok = await ask({
        title: `Mark ${f.name} unavailable?`,
        message: `Every arrangement with ${f.name} will show as unavailable until you mark the flower available again.`,
        confirmLabel: 'Mark unavailable',
        danger: true,
      })
      if (!ok) return
    }
    await setAvailable(`flower-types/${f.id}`, !out)
  }

  async function remove(p: Product) {
    const ok = await ask({
      title: 'Archive arrangement?',
      message: `"${p.name}" will be hidden from the catalog and moved to the Archive.`,
      confirmLabel: 'Archive',
      danger: true,
    })
    if (!ok) return
    setActionError('')
    try {
      await api.del(`/admin/products/${p.id}`)
      reload()
    } catch (err) {
      setActionError(errorMessage(err))
    }
  }

  return (
    <>
      <div className="my-4 flex flex-wrap items-center gap-3">
        <h1 className="m-0 mr-auto">Arrangements</h1>
        <Link to="/admin/products/new" className="btn btn-leaf">Add arrangement</Link>
      </div>

      <section aria-label="Arrangements" className="panel green-panel relative mt-8 pb-16">
        <PanelTag green>All arrangements</PanelTag>
        {error && <p role="alert" className="text-[#b42318]">{error}</p>}
        {actionError && <p role="alert" className="text-[#b42318]">{actionError}</p>}
        {options.flowerTypes.length > 0 && (
          <div className="mb-3 flex flex-wrap items-center gap-2" role="group" aria-label="Flower availability">
            <span className="w-full text-[.9rem] font-bold">Flowers in stock (click to change):</span>
            {options.flowerTypes.map((f) => (
              <button key={f.id} type="button" aria-pressed={f.available !== false} className={f.available === false ? pillDanger : pillBtn} onClick={() => toggleFlower(f)}>
                {f.name}{f.available === false ? ': unavailable' : ''}
              </button>
            ))}
          </div>
        )}
        <input
          type="search"
          className="mb-3 max-w-[340px]"
          placeholder="Search arrangements"
          aria-label="Search arrangements by name, category, occasion, flower or color"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {shown && data && (
            <p className="m-0 mr-2 text-[.9rem] text-stone" aria-live="polite">
              Showing {shown.length} of {data.length} {data.length === 1 ? 'arrangement' : 'arrangements'}
            </p>
          )}
          {search && <button type="button" className="filter-chip" onClick={() => setName('')}>Name: {name.trim()} ×</button>}
          {chips.map((c) => (
            <button key={`${c.key}-${c.value}`} type="button" className="filter-chip" aria-label={`Remove filter ${c.label}`} onClick={() => toggle(c.key, c.value)}>{c.label} ×</button>
          ))}
          {filtered ? (
            <button type="button" className={`${pillBtn} ml-auto`} onClick={clearFilters}>Clear filters</button>
          ) : (
            <span className="ml-auto text-[.8rem] text-stone">Click a column heading to filter.</span>
          )}
        </div>
        <ScrollHints>
          <div className="overflow-x-auto">
            <table className="tbl tbl-green">
              <thead>
                <tr>
                  <th><span className="sr-only">Photo</span></th>
                  <ColumnFilter title="Name" count={search ? 1 : 0}>
                    <input type="search" autoFocus placeholder="Search by name" aria-label="Search by name" value={name} onChange={(e) => setName(e.target.value)} />
                  </ColumnFilter>
                  {columns.map((c) => (
                    <ColumnFilter key={c.key} title={c.title} count={picked[c.key].length}>
                      {c.choices.length === 0 && <p className="m-0 text-stone">No choices yet.</p>}
                      {c.choices.map((x) => (
                        <label key={x.value} className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 hover:bg-leaf-tint">
                          <input type="checkbox" checked={picked[c.key].includes(x.value)} onChange={() => toggle(c.key, x.value)} />
                          {x.label}
                        </label>
                      ))}
                    </ColumnFilter>
                  ))}
                  <th>Availability</th>
                  <th><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {shown?.map((p) => (
                  <tr
                    key={p.id}
                    className="cursor-pointer select-none"
                    title="Double-click to open"
                    onDoubleClick={(e) => {
                      // Double clicks on Edit or Archive keep their own meaning.
                      if (!(e.target as HTMLElement).closest('a, button')) navigate(`/admin/products/${p.id}/edit`)
                    }}
                  >
                    <td className="w-[1%] min-w-[4.5rem]">
                      <Thumb src={p.image} />
                    </td>
                    <td className="font-bold">{p.name}</td>
                    {[p.categories, p.occasions, p.flowerTypes, p.colors].map((list, i) => (
                      <td key={i}>{list.length ? list.join(', ') : <span className="text-stone">—</span>}</td>
                    ))}
                    <td>{p.flowers ?? ''}</td>
                    <td><PriceTag price={p.price} salePrice={p.salePrice} /></td>
                    <td>
                      <button
                        type="button"
                        className={p.available ? pillBtn : pillDanger}
                        title={p.markedAvailable ? 'Click to mark unavailable' : 'Click to mark available'}
                        onClick={() => setAvailable(`products/${p.id}`, !p.markedAvailable)}
                      >
                        {p.available ? 'Available' : 'Not available'}
                      </button>
                      {!!p.missingFlowers?.length && <p className="m-0 mt-1 text-[.8rem] text-stone">No {p.missingFlowers.join(', ')}</p>}
                    </td>
                    <td className="w-[1%] text-right">
                      <div className="flex flex-col items-stretch gap-1 text-center">
                      <Link to={`/admin/products/${p.id}/edit`} className={pillBtn}>Edit</Link>
                      <PageLinkButton id={p.id} />
                      <button type="button" className={pillDanger} onClick={() => remove(p)}>Archive</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ScrollHints>
        {shown && shown.length === 0 && (
          <p className="mb-0 text-stone">{filtered ? 'No arrangements match these filters. Try changing your search or removing a filter.' : 'No arrangements yet. Use "Add arrangement" to add the first one.'}</p>
        )}
      </section>
      {confirmDialog}
    </>
  )
}
