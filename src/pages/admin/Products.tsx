import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useConfirm } from '../../components/ConfirmModal.tsx'
import PanelTag from '../../components/PanelTag.tsx'
import { api, errorMessage, useApi, type Option, type Product } from '../../lib/api.ts'
import { formatPrice } from '../../lib/format.ts'
import { useSite } from '../../lib/site-context.ts'

const pillBtn = 'cursor-pointer rounded-full border border-magenta/35 px-3.5 py-1 text-[.85rem] font-bold text-magenta hover:bg-blush'
const pillDanger = 'cursor-pointer rounded-full border border-[#b42318]/30 px-3.5 py-1 text-[.85rem] font-bold text-[#b42318] hover:bg-[#fdecea]'

function Pick({ label, all, value, items, onChange }: { label: string; all: string; value: string; items: Option[]; onChange: (v: string) => void }) {
  return (
    <label className="field">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{all}</option>
        {items.map((o) => <option key={o.id} value={String(o.id)}>{o.name}</option>)}
      </select>
    </label>
  )
}

/** The staff list of arrangements, with filters on top of the table. (The page's address still ends in /products.) */
export default function Products() {
  const { options } = useSite()
  const [ask, confirmDialog] = useConfirm()
  const [text, setText] = useState('')
  const [name, setName] = useState('')
  const [occasion, setOccasion] = useState('')
  const [category, setCategory] = useState('')
  const [flower, setFlower] = useState('')
  const [actionError, setActionError] = useState('')

  // Wait for a pause in typing before searching by name.
  useEffect(() => {
    const t = setTimeout(() => setName(text.trim()), 250)
    return () => clearTimeout(t)
  }, [text])

  const params = new URLSearchParams()
  if (name) params.set('q', name)
  if (occasion) params.set('occasion', occasion)
  if (category) params.set('category', category)
  if (flower) params.set('flower', flower)
  const filtered = params.toString() !== ''
  const { data, error, reload } = useApi<Product[]>(`/admin/products?${params}`)

  function clearFilters() {
    setText('')
    setName('')
    setOccasion('')
    setCategory('')
    setFlower('')
  }

  async function remove(p: Product) {
    const ok = await ask({
      title: 'Delete arrangement?',
      message: `"${p.name}" will be deleted for good, together with its photos and view counts.`,
      confirmLabel: 'Delete',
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

      <section aria-label="Filters" className="panel compact-fields relative mt-8">
        <PanelTag>Filters</PanelTag>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1fr_auto] xl:items-end">
          <label className="field [&_input]:font-normal">
            Name
            <input type="search" placeholder="Search by name" value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          <Pick label="Occasion" all="All occasions" value={occasion} items={options.occasions} onChange={setOccasion} />
          <Pick label="Category" all="All categories" value={category} items={options.categories} onChange={setCategory} />
          <Pick label="Flower" all="All flowers" value={flower} items={options.flowerTypes} onChange={setFlower} />
          <button type="button" className="btn btn-ghost" disabled={!filtered && !text} onClick={clearFilters}>Clear filters</button>
        </div>
      </section>

      <section aria-label="Arrangements" className="panel relative mt-8">
        <PanelTag>All arrangements</PanelTag>
        {error && <p role="alert" className="text-[#b42318]">{error}</p>}
        {actionError && <p role="alert" className="text-[#b42318]">{actionError}</p>}
        {data && (
          <p className="mt-0 mb-3 text-[.9rem] text-stone" aria-live="polite">
            Showing {data.length} {data.length === 1 ? 'arrangement' : 'arrangements'}
          </p>
        )}
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead><tr><th><span className="sr-only">Photo</span></th><th>Name</th><th>Categories</th><th>Flowers</th><th>Price</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {data?.map((p) => (
                <tr key={p.id}>
                  <td className="w-[1%]">
                    {p.image ? (
                      <img src={p.image} alt="" loading="lazy" className="size-12 rounded-lg object-cover" />
                    ) : (
                      <div aria-hidden="true" className="size-12 rounded-lg bg-[linear-gradient(160deg,#F6C9DC,#E4F1EA)]" />
                    )}
                  </td>
                  <td className="font-bold">{p.name}</td>
                  <td>{p.categories.join(', ')}</td>
                  <td>{p.flowers ?? ''}</td>
                  <td>{formatPrice(p.price)}</td>
                  <td className="text-right whitespace-nowrap">
                    <Link to={`/admin/products/${p.id}/edit`} className={`${pillBtn} mr-2 inline-block`}>Edit</Link>
                    <button type="button" className={pillDanger} onClick={() => remove(p)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data && data.length === 0 && (
          <p className="mb-0 text-stone">{filtered ? 'No arrangements match these filters. Try removing one.' : 'No arrangements yet. Use "Add arrangement" to add the first one.'}</p>
        )}
      </section>
      {confirmDialog}
    </>
  )
}
