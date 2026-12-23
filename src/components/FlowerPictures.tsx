import { useCallback, useEffect, useState } from 'react'
import { api, errorMessage, type Option } from '../lib/api.ts'

type FlowerPicture = { id: number; flowerId: number; src: string }

/** Staff upload and remove the photos of each flower type. Changes are saved right away. */
export default function FlowerPictures({ flowers }: { flowers: Option[] }) {
  const [pictures, setPictures] = useState<FlowerPicture[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(
    () => api.get<FlowerPicture[]>('/admin/flower-pictures').then(setPictures, (err) => setError(errorMessage(err))),
    [],
  )
  useEffect(() => {
    load()
  }, [load])

  async function run(action: () => Promise<unknown>) {
    setError('')
    setBusy(true)
    try {
      await action()
      await load()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }
  function add(flowerId: number, files: File[]) {
    if (!files.length) return
    const data = new FormData()
    files.forEach((f) => data.append('photos', f))
    run(() => api.post(`/admin/flower-types/${flowerId}/pictures`, data))
  }
  function remove(p: FlowerPicture, name: string) {
    if (confirm(`Remove this photo of ${name}?`)) run(() => api.del(`/admin/flower-pictures/${p.id}`))
  }

  return (
    <section className="panel">
      <h2>Flower type images</h2>
      <p className="text-[.85rem] text-stone">JPG, PNG, WebP or GIF, up to 8 MB each. Changes are saved right away.</p>
      {error && <p role="alert" className="text-[#b42318]">{error}</p>}
      {busy && <p role="status">Saving…</p>}
      <ul>
        {flowers.map((f) => (
          <li key={f.id} className="border-b border-line py-3">
            <p className="mb-2 font-bold">{f.name}</p>
            <div className="flex flex-wrap items-end gap-3">
              {pictures.filter((p) => p.flowerId === f.id).map((p) => (
                <figure key={p.id} className="m-0 text-center">
                  <img src={p.src} alt={f.name} className="block size-24 rounded-xl border border-line object-cover" />
                  <button type="button" disabled={busy} className="mt-1 cursor-pointer rounded-full border border-magenta/35 px-3 py-0.5 text-[.8rem] font-bold text-magenta hover:bg-blush" onClick={() => remove(p, f.name)}>Remove</button>
                </figure>
              ))}
              <label className="block max-w-[280px]">
                <span className="text-[.85rem]">Add photos of {f.name}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  multiple
                  disabled={busy}
                  onChange={(e) => {
                    add(f.id, Array.from(e.target.files ?? []))
                    e.target.value = '' // so the same file can be chosen again
                  }}
                />
              </label>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
