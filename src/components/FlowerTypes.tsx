import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { api, errorMessage, type Option } from '../lib/api.ts'
import FlowerIcon from './FlowerIcon.tsx'
import RenameForm from './RenameForm.tsx'
import { iconBtn, removeBtn, useOptionActions } from './OptionActions.tsx'

type FlowerPicture = { id: number; flowerId: number; src: string }

const ACCEPT = 'image/jpeg,image/png,image/webp,image/gif'

function uploadPhotos(flowerId: number, files: File[]) {
  const data = new FormData()
  files.forEach((f) => data.append('photos', f))
  return api.post(`/admin/flower-types/${flowerId}/pictures`, data)
}

/** Flower types and their photos in one place: a new flower is added with its pictures in one step. */
export default function FlowerTypes({ flowers }: { flowers: Option[] }) {
  const { ask, confirmDialog, editing, setEditing, error, setError, rename, remove, reload } = useOptionActions('flower-types', 'flower type')
  // null until loaded, so no flower is wrongly marked as having no picture.
  const [pictures, setPictures] = useState<FlowerPicture[] | null>(null)
  const [name, setName] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [busy, setBusy] = useState(false)
  const fileBox = useRef<HTMLInputElement>(null)

  const load = useCallback(
    () => api.get<FlowerPicture[]>('/admin/flower-pictures').then(setPictures, (err) => setError(errorMessage(err))),
    [setError],
  )
  useEffect(() => {
    load()
  }, [load])

  async function change(action: () => Promise<unknown>) {
    setError('')
    setBusy(true)
    try {
      await action()
      await load()
    } catch (err) {
      setError(errorMessage(err))
    }
    setBusy(false)
  }

  async function add(e: FormEvent) {
    e.preventDefault()
    const wanted = name.trim()
    if (!wanted) return
    const ok = await ask({
      title: 'Add this flower type?',
      message: files.length ? `"${wanted}" will be added with ${files.length} ${files.length === 1 ? 'photo' : 'photos'}.` : `"${wanted}" will be added without a picture.`,
      confirmLabel: 'Add',
    })
    if (!ok) return
    await change(async () => {
      const { id } = await api.post<{ id: number }>('/admin/options/flower-types', { name: wanted })
      const chosen = files
      setName('')
      setFiles([])
      if (fileBox.current) fileBox.current.value = ''
      reload()
      if (!chosen.length) return
      try {
        await uploadPhotos(id, chosen)
      } catch (err) {
        throw new Error(`"${wanted}" was added, but its photos were not. ${errorMessage(err)}`, { cause: err })
      }
    })
  }

  async function addPhotos(f: Option, chosen: File[]) {
    if (!chosen.length) return
    const ok = await ask({
      title: chosen.length === 1 ? 'Upload this photo?' : `Upload ${chosen.length} photos?`,
      message: `They will be added to ${f.name} and saved right away.`,
      confirmLabel: 'Upload',
    })
    if (ok) change(() => uploadPhotos(f.id, chosen))
  }

  async function removePhoto(p: FlowerPicture, flower: string) {
    const ok = await ask({ title: 'Archive photo?', message: `This photo of ${flower} will be moved to the Archive.`, confirmLabel: 'Archive', danger: true })
    if (ok) change(() => api.del(`/admin/flower-pictures/${p.id}`))
  }

  const picker = (f: Option) => (
    <input
      type="file"
      accept={ACCEPT}
      multiple
      disabled={busy}
      className="sr-only"
      aria-label={`Add photos of ${f.name}`}
      onChange={(e) => {
        addPhotos(f, Array.from(e.target.files ?? []))
        e.target.value = '' // so the same file can be chosen again
      }}
    />
  )

  return (
    <fieldset className="choice-group mt-6 min-w-0 rounded-xl border border-leaf/20 bg-leaf-tint px-4 py-3">
      <legend className="tag-green flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[.85rem]">
        <FlowerIcon color="#ffffff" className="size-3.5 shrink-0" />
        Flower types
      </legend>
      <form onSubmit={add} className="add-choice mb-3 flex flex-wrap items-center gap-2">
        <input type="text" required maxLength={60} className="max-w-[220px] text-[.85rem]" placeholder="New flower type" aria-label="New flower type" value={name} onChange={(e) => setName(e.target.value)} />
        <input ref={fileBox} type="file" accept={ACCEPT} multiple className="max-w-[300px] text-[.85rem]" aria-label="Photos of the new flower type" onChange={(e) => setFiles(Array.from(e.target.files ?? []).slice(0, 10))} />
        <button type="submit" className="btn text-[.85rem]" disabled={busy || !name.trim()}>Add</button>
        <span className="text-[.8rem] text-stone">JPG, PNG, WebP or GIF, up to 8 MB each.</span>
      </form>
      {error && <p role="alert" className="text-[#b42318]">{error}</p>}
      {busy && <p role="status">Saving…</p>}
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 md:grid-cols-3 xl:grid-cols-5">
        {flowers.length === 0 && <li className="col-span-full text-stone">None yet. Add one above.</li>}
        {flowers.map((f) => {
          const own = pictures?.filter((p) => p.flowerId === f.id)
          return (
            <li key={f.id} className="flex min-w-0 flex-col gap-2 rounded-xl border border-leaf/25 bg-white p-2">
              {own?.length === 0 ? (
                <label className="grid aspect-square cursor-pointer place-content-center justify-items-center gap-1 rounded-lg border-2 border-dashed border-[#b7791f] bg-[#fff7e6] text-[.85rem] font-bold text-[#8a5300] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-leaf">
                  <span aria-hidden="true" className="text-[1.6rem] leading-none">⚠</span>
                  Add picture
                  {picker(f)}
                </label>
              ) : (
                <div className={`grid aspect-square content-start gap-2 overflow-y-auto ${own && own.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                  {own?.map((p) => (
                    <div key={p.id} className="relative aspect-square min-w-0">
                      <img src={p.src} alt={f.name} className="size-full rounded-lg object-cover" />
                      <button type="button" disabled={busy} aria-label={`Archive photo of ${f.name}`} title="Archive photo" className={`${removeBtn} absolute top-1 right-1`} onClick={() => removePhoto(p, f.name)}>×</button>
                    </div>
                  ))}
                </div>
              )}
              {editing?.id === f.id ? (
                <RenameForm label={`New name for ${f.name}`} value={editing.name} onChange={(v) => setEditing({ id: f.id, name: v })} onSave={() => rename(f.name)} onCancel={() => setEditing(null)} />
              ) : (
                <div className="flex items-center gap-1">
                  <span className="mr-auto min-w-0 break-words font-bold">{f.name}</span>
                  {!!own?.length && (
                    <label className={`${iconBtn} has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-leaf`} title="Add photo">
                      +{picker(f)}
                    </label>
                  )}
                  <button type="button" className={iconBtn} aria-label={`Rename ${f.name}`} title="Rename" onClick={() => setEditing({ id: f.id, name: f.name })}>✎</button>
                  <button type="button" className={removeBtn} aria-label={`Remove ${f.name}`} title="Remove flower type" onClick={() => remove(f)}>×</button>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {confirmDialog}
    </fieldset>
  )
}
