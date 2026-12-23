import { useState, type FormEvent } from 'react'
import { useConfirm } from '../../components/ConfirmModal.tsx'
import FlowerPictures from '../../components/FlowerPictures.tsx'
import { api, errorMessage, type Option } from '../../lib/api.ts'
import { useSite } from '../../lib/site-context.ts'

const pillBtn = 'cursor-pointer rounded-full border border-magenta/35 px-3 py-0.5 text-[.85rem] font-bold text-magenta hover:bg-blush'
const pillDanger = 'cursor-pointer rounded-full border border-[#b42318]/30 px-3 py-0.5 text-[.85rem] font-bold text-[#b42318] hover:bg-[#fdecea]'

function List({ title, kind, items, singular }: { title: string; kind: string; items: Option[]; singular: string }) {
  const { reload } = useSite()
  const [ask, confirmDialog] = useConfirm()
  const [editing, setEditing] = useState<{ id: number; name: string } | null>(null)
  const [newName, setNewName] = useState('')
  const [error, setError] = useState('')

  async function run(action: () => Promise<unknown>) {
    setError('')
    try {
      await action()
      reload()
      return true
    } catch (err) {
      setError(errorMessage(err))
      return false
    }
  }

  async function add(e: FormEvent) {
    e.preventDefault()
    const ok = await ask({ title: `Add this ${singular}?`, message: `"${newName.trim()}" will be added to the ${title.toLowerCase()} list.`, confirmLabel: 'Add' })
    if (!ok) return
    if (await run(() => api.post(`/admin/options/${kind}`, { name: newName }))) setNewName('')
  }
  async function rename(e: FormEvent) {
    e.preventDefault()
    if (!editing) return
    const old = items.find((o) => o.id === editing.id)?.name ?? ''
    const ok = await ask({ title: `Rename this ${singular}?`, message: `"${old}" will be renamed to "${editing.name.trim()}".`, confirmLabel: 'Rename' })
    if (!ok) return
    if (editing && (await run(() => api.put(`/admin/options/${kind}/${editing.id}`, { name: editing.name })))) setEditing(null)
  }
  async function remove(o: Option) {
    const note = o.uses ? ` It will also be removed from ${o.uses} ${o.uses === 1 ? 'arrangement' : 'arrangements'}.` : ''
    const ok = await ask({ title: `Remove this ${singular}?`, message: `"${o.name}" will be removed.${note}`, confirmLabel: 'Remove', danger: true })
    if (ok) run(() => api.del(`/admin/options/${kind}/${o.id}`))
  }

  return (
    <section className="panel">
      <h2>{title}</h2>
      <ul className="mb-3 [&_li]:flex [&_li]:items-center [&_li]:gap-2 [&_li]:border-b [&_li]:border-line [&_li]:py-2 [&_li:last-child]:border-b-0 [&_span]:mr-auto">
        {items.map((o) =>
          editing?.id === o.id ? (
            <li key={o.id}>
              <form onSubmit={rename} className="flex w-full items-center gap-2">
                <input type="text" autoFocus maxLength={60} className="max-w-[280px]" aria-label={`New name for ${o.name}`} value={editing.name} onChange={(e) => setEditing({ id: o.id, name: e.target.value })} />
                <button type="submit" className={pillBtn}>Save</button>
                <button type="button" className={pillBtn} onClick={() => setEditing(null)}>Cancel</button>
              </form>
            </li>
          ) : (
            <li key={o.id}>
              <span>{o.name}</span>
              <button type="button" className={pillBtn} onClick={() => setEditing({ id: o.id, name: o.name })}>Rename</button>
              <button type="button" className={pillDanger} onClick={() => remove(o)}>Remove</button>
            </li>
          ),
        )}
      </ul>
      {error && <p role="alert" className="text-[#b42318]">{error}</p>}
      <form onSubmit={add} className="my-4 flex flex-wrap items-center gap-3">
        <input type="text" required maxLength={60} className="max-w-[280px]" placeholder={`New ${singular} name`} aria-label={`New ${singular} name`} value={newName} onChange={(e) => setNewName(e.target.value)} />
        <button type="submit" className="btn btn-leaf">Add</button>
      </form>
      {confirmDialog}
    </section>
  )
}

export default function Options() {
  const { options } = useSite()
  return (
    <>
      <h1>Filter options</h1>
      <p>These lists appear in the catalog filters and the Occasions menu.</p>
      <List title="Categories" kind="categories" singular="category" items={options.categories} />
      <List title="Occasions" kind="occasions" singular="occasion" items={options.occasions} />
      <List title="Flower types" kind="flower-types" singular="flower type" items={options.flowerTypes} />
      <FlowerPictures flowers={options.flowerTypes} />
      <List title="Colors" kind="colors" singular="color" items={options.colors} />
      <section className="panel">
        <h2>Flower count groups</h2>
        <table className="tbl">
          <thead><tr><th>Group</th><th>From</th><th>To</th></tr></thead>
          <tbody>
            {options.flowerCounts.map((g) => <tr key={g.id}><td>{g.name}</td><td>{g.min}</td><td>{g.max ?? 'and up'}</td></tr>)}
          </tbody>
        </table>
      </section>
    </>
  )
}
