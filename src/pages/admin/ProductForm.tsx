import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, errorMessage, useApi, type AdminProduct, type Option, type Picture } from '../../lib/api.ts'
import { useSite } from '../../lib/site-context.ts'

const blank: AdminProduct = {
  id: 0, name: '', description: '', size: 'Medium', price: '', flowers: null,
  categoryIds: [], occasionIds: [], flowerIds: [], colorIds: [], pictures: [],
}

function Checks({ title, items, selected, onChange }: { title: string; items: Option[]; selected: number[]; onChange: (ids: number[]) => void }) {
  return (
    <fieldset className="flex flex-wrap gap-x-[18px] gap-y-2 border border-line bg-white p-3 [&_label]:flex [&_label]:items-center [&_label]:gap-1.5">
      <legend className="px-1.5 font-bold">{title}</legend>
      {items.length === 0 && <span className="text-stone">Add some under Filter options first.</span>}
      {items.map((i) => (
        <label key={i.id}>
          <input
            type="checkbox"
            checked={selected.includes(i.id)}
            onChange={() => onChange(selected.includes(i.id) ? selected.filter((x) => x !== i.id) : [...selected, i.id])}
          />{' '}
          {i.name}
        </label>
      ))}
    </fieldset>
  )
}

function Editor({ initial }: { initial: AdminProduct }) {
  const navigate = useNavigate()
  const { options } = useSite()
  const [savedId, setSavedId] = useState<number | null>(initial.id || null)
  const [form, setForm] = useState(initial)
  const [files, setFiles] = useState<File[]>([])
  const [pictures, setPictures] = useState<Picture[]>(initial.pictures)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = <K extends keyof AdminProduct>(key: K, value: AdminProduct[K]) => setForm((f) => ({ ...f, [key]: value }))

  async function uploadFiles(id: number) {
    if (!files.length) return
    const data = new FormData()
    files.forEach((f) => data.append('photos', f))
    setPictures(await api.post<Picture[]>(`/admin/products/${id}/pictures`, data))
    setFiles([])
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const body = {
      name: form.name, description: form.description, size: form.size, price: form.price,
      flowers: form.flowers, categoryIds: form.categoryIds, occasionIds: form.occasionIds,
      flowerIds: form.flowerIds, colorIds: form.colorIds,
    }
    try {
      let id = savedId
      if (id) await api.put(`/admin/products/${id}`, body)
      else {
        id = (await api.post<{ id: number }>('/admin/products', body)).id
        setSavedId(id) // if the photos fail below, saving again edits this product instead of adding a copy
      }
      await uploadFiles(id)
      navigate('/admin/products')
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  async function photoAction(action: () => Promise<unknown>) {
    setError('')
    try {
      await action()
      if (savedId) setPictures((await api.get<AdminProduct>(`/admin/products/${savedId}`)).pictures)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  async function remove() {
    if (!savedId || !confirm(`Delete "${form.name}"? This also deletes its photos and view counts.`)) return
    try {
      await api.del(`/admin/products/${savedId}`)
      navigate('/admin/products')
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <>
      <h1>{initial.id ? 'Edit product' : 'Add product'}</h1>
      <form onSubmit={save} className="grid max-w-[720px] gap-[18px]">
        <label className="field">Name<input type="text" required maxLength={150} value={form.name} onChange={(e) => set('name', e.target.value)} /></label>
        <label className="field">Description<textarea rows={4} maxLength={5000} value={form.description} onChange={(e) => set('description', e.target.value)} /></label>

        {pictures.length > 0 && (
          <fieldset className="border border-line bg-white p-3">
            <legend className="px-1.5 font-bold">Current photos</legend>
            <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3">
              {pictures.map((p) => (
                <li key={p.id} className="grid gap-1.5">
                  <img src={p.src} alt="" className="aspect-square w-full rounded-xs object-cover" />
                  {p.isPrimary ? (
                    <span className="text-[.85rem] font-bold text-leaf">Main photo</span>
                  ) : (
                    <button type="button" className="text-left text-[.85rem] text-magenta" onClick={() => photoAction(() => api.put(`/admin/pictures/${p.id}/primary`))}>Make main photo</button>
                  )}
                  <button type="button" className="text-left text-[.85rem] text-[#b42318]" onClick={() => confirm('Remove this photo?') && photoAction(() => api.del(`/admin/pictures/${p.id}`))}>Remove</button>
                </li>
              ))}
            </ul>
            <p className="mb-0 text-[.85rem] text-stone">Changes to current photos are saved right away.</p>
          </fieldset>
        )}
        <label className="field">
          {pictures.length ? 'Add more photos' : 'Photos'}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
          <span className="text-[.85rem] font-normal text-stone">JPG, PNG, WebP or GIF, up to 8 MB each. The first photo becomes the main one.</span>
        </label>

        <label className="field">Size
          <select value={form.size} onChange={(e) => set('size', e.target.value)}><option>Small</option><option>Medium</option><option>Large</option></select>
        </label>
        <label className="field">Price in pesos
          <input type="text" inputMode="decimal" required placeholder="1450" value={form.price} onChange={(e) => set('price', e.target.value)} />
        </label>
        <label className="field">Number of flowers
          <input type="number" min={1} step={1} value={form.flowers ?? ''} onChange={(e) => set('flowers', e.target.value === '' ? null : Number(e.target.value))} />
        </label>
        <Checks title="Categories" items={options.categories} selected={form.categoryIds} onChange={(v) => set('categoryIds', v)} />
        <Checks title="Occasions" items={options.occasions} selected={form.occasionIds} onChange={(v) => set('occasionIds', v)} />
        <Checks title="Flower types" items={options.flowerTypes} selected={form.flowerIds} onChange={(v) => set('flowerIds', v)} />
        <Checks title="Colors" items={options.colors} selected={form.colorIds} onChange={(v) => set('colorIds', v)} />

        {error && <p role="alert" className="m-0 text-[#b42318]">{error}</p>}
        <div className="my-4 flex flex-wrap items-center gap-3">
          <button type="submit" className="btn btn-leaf" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button>
          <Link to="/admin/products" className="btn btn-ghost">Cancel</Link>
          {savedId && <button type="button" className="btn btn-danger" onClick={remove}>Delete product</button>}
        </div>
      </form>
    </>
  )
}

export default function ProductForm({ editing }: { editing: boolean }) {
  const { id } = useParams()
  const { data, error, loading } = useApi<AdminProduct>(editing ? `/admin/products/${id}` : null)
  if (!editing) return <Editor initial={blank} />
  if (loading) return <p className="text-stone">Loading…</p>
  if (error || !data) {
    return (
      <>
        <h1>Edit product</h1>
        <p role="alert" className="text-[#b42318]">{error}</p>
        <Link to="/admin/products" className="btn btn-ghost">Back to products</Link>
      </>
    )
  }
  return <Editor key={data.id} initial={data} />
}
