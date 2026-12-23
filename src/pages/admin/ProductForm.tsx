import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, errorMessage, useApi, type AdminProduct, type Option, type Picture } from '../../lib/api.ts'
import { useConfirm } from '../../components/ConfirmModal.tsx'
import FlowerIcon from '../../components/FlowerIcon.tsx'
import PanelTag from '../../components/PanelTag.tsx'
import { formatPrice } from '../../lib/format.ts'
import { useSite } from '../../lib/site-context.ts'

const blank: AdminProduct = {
  id: 0, name: '', description: '', price: '', flowers: null,
  categoryIds: [], occasionIds: [], flowerIds: [], colorIds: [], pictures: [],
}

type ChecksProps = {
  title: string
  singular: string
  kind: string
  items: Option[]
  selected: number[]
  onChange: (ids: number[]) => void
  onAdded: (id: number) => void
}

/** A field's name with a small flower beside it. */
function FieldName({ children }: { children: ReactNode }) {
  return (
    <span className="flex items-center gap-2 font-bold">
      <FlowerIcon className="size-4 shrink-0" />
      {children}
    </span>
  )
}

type Shown = { key: string; src: string; label: string; saved?: Picture; file?: File }

/** One photo at full size. Escape, Close or a click outside shuts it. */
function PhotoModal({ photo, onClose, onRemove, onMakeMain }: { photo: Shown; onClose: () => void; onRemove: () => void; onMakeMain?: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={photo.label}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto max-w-[min(92vw,720px)] rounded-2xl border border-magenta/25 bg-white p-0 backdrop:bg-black/60"
    >
      <div className="grid gap-3 p-4">
        <img src={photo.src} alt={photo.label} className="mx-auto max-h-[70svh] max-w-full rounded-lg object-contain" />
        <div className="flex flex-wrap justify-end gap-2">
          {onMakeMain && <button type="button" className="btn btn-ghost" onClick={onMakeMain}>Make main photo</button>}
          <button type="button" className="btn btn-danger" onClick={onRemove}>Remove</button>
          <button type="button" className="btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </dialog>
  )
}

/** A group of checkboxes with a box for adding a new choice, which is ticked straight away. */
function Checks({ title, singular, kind, items, selected, onChange, onAdded }: ChecksProps) {
  const { reload } = useSite()
  const [ask, confirmDialog] = useConfirm()
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [adding, setAdding] = useState(false)

  async function add() {
    const wanted = name.trim()
    if (!wanted || adding) return
    setError('')
    // Already on the list: just tick it.
    const existing = items.find((i) => i.name.toLowerCase() === wanted.toLowerCase())
    if (existing) {
      onAdded(existing.id)
      setName('')
      return
    }
    const ok = await ask({
      title: `Add this ${singular}?`,
      message: `"${wanted}" will be added to the ${title.toLowerCase()} list.`,
      confirmLabel: 'Add',
    })
    if (!ok) return
    setAdding(true)
    try {
      const { id } = await api.post<{ id: number }>(`/admin/options/${kind}`, { name: wanted })
      onAdded(id)
      setName('')
      reload()
    } catch (err) {
      setError(errorMessage(err))
    }
    setAdding(false)
  }

  return (
    <fieldset className="min-w-0 rounded-xl border border-line bg-blush-light px-4 py-3">
      <legend className="flex items-center gap-1.5 rounded-full border border-magenta/25 bg-white px-2.5 py-0.5 text-[.85rem]">
        <FlowerIcon className="size-3.5 shrink-0" />
        {title}
      </legend>
      <div className="flex flex-wrap gap-x-[18px] gap-y-2 [&_label]:flex [&_label]:items-center [&_label]:gap-1.5">
        {items.length === 0 && <span className="text-stone">None yet. Add one below.</span>}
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
      </div>
      <div className="add-choice mt-3 flex items-center gap-2">
        <input
          type="text"
          maxLength={60}
          className="min-w-0 max-w-[200px] text-[.85rem]"
          placeholder={`New ${singular}`}
          aria-label={`New ${singular}`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          // Enter adds the choice instead of saving the whole product.
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return
            e.preventDefault()
            add()
          }}
        />
        <button type="button" className="btn btn-ghost text-[.85rem]" disabled={adding || !name.trim()} onClick={add}>Add</button>
      </div>
      {error && <p role="alert" className="mt-2 mb-0 text-[#b42318]">{error}</p>}
      {confirmDialog}
    </fieldset>
  )
}

type PreviewProps = { form: AdminProduct; photos: string[]; options: ReturnType<typeof useSite>['options'] }

/** Reads the price the same way the server does, so "1,450" and "sold" preview correctly. */
function previewPrice(value: string) {
  const text = value.replace(/[₱,\s]/g, '')
  if (/^sold$/i.test(text)) return 'Sold'
  return /^\d+(\.\d{1,2})?$/.test(text) ? text : null
}

/** The catalog card, as visitors will see it. */
function CardPreview({ form, photos }: Omit<PreviewProps, 'options'>) {
  const price = previewPrice(form.price)
  return (
    <div className="flex w-full max-w-[280px] flex-col lg:max-w-none">
      <h3>Catalog card</h3>
      <div data-preview className="rounded-xl border border-line bg-white p-3">
        {photos[0] ? <img src={photos[0]} alt="" className="aspect-[4/5] w-full rounded-xs object-cover" /> : <div className="ph">No photo yet</div>}
        <h3 className="mt-2.5 mb-0.5 break-words">{form.name || 'Arrangement name'}</h3>
        <p className={`m-0 font-bold ${price === 'Sold' ? 'text-stone' : 'text-magenta'}`}>{price ? formatPrice(price) : 'Price'}</p>
        {form.flowers !== null && <p className="mb-0 text-[.9rem] text-stone">{form.flowers} flowers</p>}
      </div>
    </div>
  )
}

/** The arrangement's own page, as visitors will see it. Nothing in it links anywhere or counts as a view. */
function PagePreview({ form, photos, options }: PreviewProps) {
  const [selected, setSelected] = useState(0)
  const price = previewPrice(form.price)
  const main = photos[selected] ?? photos[0]
  const rows = ([
    ['Categories', options.categories, form.categoryIds],
    ['Occasions', options.occasions, form.occasionIds],
    ['Flower types', options.flowerTypes, form.flowerIds],
    ['Colors', options.colors, form.colorIds],
  ] as const).map(([label, items, ids]) => [label, items.filter((i) => ids.includes(i.id)).map((i) => i.name).join(', ')])

  return (
    <div className="@container flex min-w-0 flex-col">
      <h3>Arrangement page</h3>
      <div className="grid flex-1 grid-cols-1 content-start gap-8 rounded-xl border border-line bg-blush-light p-5 @xl:grid-cols-2">
        <div>
          {main ? <img src={main} alt="" className="aspect-square w-full rounded-xs object-cover" /> : <div className="ph aspect-square">No photo yet</div>}
          {photos.length > 1 && (
            <div className="mt-2.5 grid grid-cols-4 gap-2.5">
              {photos.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSelected(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-pressed={main === src}
                  className={`overflow-hidden rounded-xs border-2 p-0 ${main === src ? 'border-magenta' : 'border-transparent'}`}
                >
                  <img src={src} alt="" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="min-w-0 break-words">
          <p className="mb-[.5em] font-serif text-[length:clamp(2rem,5vw,3.2rem)] leading-[1.15]">{form.name || 'Arrangement name'}</p>
          <p className={`mb-[.5em] text-[1.6rem] font-bold ${price === 'Sold' ? 'text-stone' : 'text-magenta'}`}>{price ? formatPrice(price) : 'Price'}</p>
          {form.description && <p className="text-justify hyphens-auto whitespace-pre-line">{form.description}</p>}
          <dl className="my-5 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-1.5 [&_dt]:font-bold">
            {form.flowers !== null && <><dt>Number of flowers</dt><dd>{form.flowers}</dd></>}
            {rows.filter(([, names]) => names).map(([label, names]) => (
              <Fragment key={label}><dt>{label}</dt><dd>{names}</dd></Fragment>
            ))}
          </dl>
          <span className="btn cursor-default">How to order</span>
        </div>
      </div>
    </div>
  )
}

function Editor({ initial }: { initial: AdminProduct }) {
  const navigate = useNavigate()
  const { options } = useSite()
  const [ask, confirmDialog] = useConfirm()
  const [savedId, setSavedId] = useState<number | null>(initial.id || null)
  const [form, setForm] = useState(initial)
  const [files, setFiles] = useState<File[]>([])
  const [pictures, setPictures] = useState<Picture[]>(initial.pictures)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = <K extends keyof AdminProduct>(key: K, value: AdminProduct[K]) => setForm((f) => ({ ...f, [key]: value }))

  // Temporary addresses for the chosen files, so they can be shown before they are uploaded.
  const [filePreviews, setFilePreviews] = useState<string[]>([])
  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f))
    setFilePreviews(urls)
    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [files])
  // Saved photos first, main one leading (as on the public page), then the new ones.
  const photos = [...[...pictures].sort((x, y) => Number(y.isPrimary) - Number(x.isPrimary)).map((p) => p.src), ...filePreviews]

  // Ticks a choice without disturbing anything typed or ticked while it was being added.
  const tick = (key: 'categoryIds' | 'occasionIds' | 'flowerIds' | 'colorIds') => (id: number) =>
    setForm((f) => ({ ...f, [key]: [...new Set([...f[key], id])] }))

  const [viewing, setViewing] = useState<string | null>(null)
  const shown: Shown[] = [
    ...pictures.map((p) => ({ key: `saved-${p.id}`, src: p.src, label: p.isPrimary ? 'Main photo' : 'Saved photo', saved: p })),
    ...filePreviews.map((src, i) => ({ key: src, src, label: files[i]?.name ?? 'New photo', file: files[i] })),
  ]
  const open = shown.find((x) => x.key === viewing)

  // A saved photo is deleted at once; a newly chosen one is just taken off the list.
  async function removePhoto(x: Shown) {
    const ok = await ask({
      title: 'Remove photo?',
      message: x.saved ? 'This photo will be deleted for good.' : 'This photo will be taken off the list. It has not been saved yet.',
      confirmLabel: 'Remove',
      danger: true,
    })
    if (!ok) return
    if (x.saved) {
      const { id } = x.saved
      photoAction(() => api.del(`/admin/pictures/${id}`))
    } else setFiles((all) => all.filter((f) => f !== x.file))
    setViewing(null)
  }

  async function makeMain(id: number) {
    const ok = await ask({ title: 'Make this the main photo?', message: 'It will be the first photo visitors see.', confirmLabel: 'Make main photo' })
    if (!ok) return
    setViewing(null)
    photoAction(() => api.put(`/admin/pictures/${id}/primary`))
  }

  async function uploadFiles(id: number) {
    if (!files.length) return
    const data = new FormData()
    files.forEach((f) => data.append('photos', f))
    setPictures(await api.post<Picture[]>(`/admin/products/${id}/pictures`, data))
    setFiles([])
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    const ok = await ask({
      title: savedId ? 'Save changes?' : 'Add this arrangement?',
      message: savedId ? `Your changes to "${form.name}" will be saved.` : `"${form.name}" will be added to the catalog.`,
      confirmLabel: savedId ? 'Save changes' : 'Add arrangement',
    })
    if (!ok) return
    setBusy(true)
    setError('')
    const body = {
      name: form.name, description: form.description, price: form.price,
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
    if (!savedId) return
    const ok = await ask({
      title: 'Delete arrangement?',
      message: `"${form.name}" will be deleted for good, together with its photos and view counts.`,
      confirmLabel: 'Delete',
      danger: true,
    })
    if (!ok) return
    try {
      await api.del(`/admin/products/${savedId}`)
      navigate('/admin/products')
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <>
      <h1>{initial.id ? 'Edit arrangement' : 'Add arrangement'}</h1>
      <div>
        <form onSubmit={save} className="panel compact-fields relative grid gap-[18px] lg:grid-cols-2 [&_.field]:font-normal">
          <PanelTag>Arrangement information</PanelTag>
          <div className="flex flex-col gap-[18px]">
          <label className="field"><FieldName>Name</FieldName><input type="text" required maxLength={150} value={form.name} onChange={(e) => set('name', e.target.value)} /></label>
          <label className="field flex-1 grid-rows-[auto_1fr]"><FieldName>Description</FieldName><textarea rows={8} className="h-full min-h-[190px]" maxLength={5000} value={form.description} onChange={(e) => set('description', e.target.value)} /></label>

          <div className="grid gap-3">
            <label className="field">
              <FieldName>{pictures.length ? 'Add more photos' : 'Photos'}</FieldName>
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={(e) => {
                const added = Array.from(e.target.files ?? [])
                // The server takes up to 10 at a time. Clearing the box lets the same file be chosen again.
                setFiles((all) => [...all, ...added].slice(0, 10))
                e.target.value = ''
              }} />
              <span className="text-[.85rem] font-normal text-stone">JPG, PNG, WebP or GIF, up to 8 MB each. The first photo becomes the main one.</span>
            </label>
            {shown.length > 0 && (
              <ul aria-label="Photos" className="m-0 flex list-none flex-wrap gap-2 p-0">
                {shown.map((x) => (
                  <li key={x.key} className="relative">
                    <button type="button" aria-label={`View ${x.label}`} title={x.label} onClick={() => setViewing(x.key)} className={`block cursor-zoom-in overflow-hidden rounded-lg border-2 p-0 ${x.saved?.isPrimary ? 'border-leaf' : 'border-line'}`}>
                      <img src={x.src} alt="" className="size-14 object-cover" />
                    </button>
                    <button type="button" aria-label={`Remove ${x.label}`} title="Remove" onClick={() => removePhoto(x)} className="absolute -top-1.5 -right-1.5 grid size-5 cursor-pointer place-items-center rounded-full border border-[#b42318]/40 bg-white text-[.8rem] leading-none text-[#b42318]">×</button>
                  </li>
                ))}
              </ul>
            )}
            {open && (
              <PhotoModal
                key={open.key}
                photo={open}
                onClose={() => setViewing(null)}
                onRemove={() => removePhoto(open)}
                onMakeMain={open.saved && !open.saved.isPrimary ? () => makeMain(open.saved!.id) : undefined}
              />
            )}
          </div>

          <label className="field"><FieldName>Price in pesos</FieldName>
            <input type="text" inputMode="decimal" required placeholder="1450" value={form.price} onChange={(e) => set('price', e.target.value)} />
          </label>
          <label className="field"><FieldName>Number of flowers</FieldName>
            <input type="number" min={1} step={1} value={form.flowers ?? ''} onChange={(e) => set('flowers', e.target.value === '' ? null : Number(e.target.value))} />
          </label>
          </div>
          <div className="flex flex-col gap-[18px] [&>fieldset]:flex-1">
          <Checks title="Categories" singular="category" kind="categories" items={options.categories} selected={form.categoryIds} onChange={(v) => set('categoryIds', v)} onAdded={tick('categoryIds')} />
          <Checks title="Occasions" singular="occasion" kind="occasions" items={options.occasions} selected={form.occasionIds} onChange={(v) => set('occasionIds', v)} onAdded={tick('occasionIds')} />
          <Checks title="Flower types" singular="flower type" kind="flower-types" items={options.flowerTypes} selected={form.flowerIds} onChange={(v) => set('flowerIds', v)} onAdded={tick('flowerIds')} />
          <Checks title="Colors" singular="color" kind="colors" items={options.colors} selected={form.colorIds} onChange={(v) => set('colorIds', v)} onAdded={tick('colorIds')} />

          </div>

          {error && <p role="alert" className="m-0 text-[#b42318] lg:col-span-2">{error}</p>}
          <div className="my-4 flex flex-wrap items-center gap-3 lg:col-span-2">
            <button type="submit" className="btn btn-leaf" disabled={busy}>{busy ? 'Saving…' : 'Save arrangement'}</button>
            <button type="button" className="btn btn-ghost" onClick={() => document.getElementById('product-preview')?.scrollIntoView({ behavior: 'smooth' })}>Preview</button>
            <Link to="/admin/products" className="btn btn-ghost">Cancel</Link>
            {savedId && <button type="button" className="btn btn-danger" onClick={remove}>Delete arrangement</button>}
          </div>
        </form>
        <aside id="product-preview" aria-label="Preview" className="panel relative min-w-0 scroll-mt-4">
          <PanelTag>Preview</PanelTag>
          <div className="grid items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
            <CardPreview form={form} photos={photos} />
            <PagePreview form={form} photos={photos} options={options} />
          </div>
        </aside>
      </div>
      {confirmDialog}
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
        <h1>Edit arrangement</h1>
        <p role="alert" className="text-[#b42318]">{error}</p>
        <Link to="/admin/products" className="btn btn-ghost">Back to arrangements</Link>
      </>
    )
  }
  return <Editor key={data.id} initial={data} />
}
