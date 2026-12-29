import { useState, type FormEvent } from 'react'
import { api, type FlowerCountGroup } from '../lib/api.ts'
import { iconBtn, removeBtn, useOptionActions } from './OptionActions.tsx'

type Draft = { name: string; min: string; max: string }
const blank: Draft = { name: '', min: '', max: '' }
const range = (g: { min: number; max: number | null }) => (g.max == null ? `${g.min}+` : `${g.min}–${g.max}`)

/** The name and the smallest and largest number of flowers. Used to add a group and to edit one. */
function GroupForm({ value, onChange, onSubmit, submitLabel, onCancel }: { value: Draft; onChange: (d: Draft) => void; onSubmit: () => void; submitLabel: string; onCancel?: () => void }) {
  const set = (key: keyof Draft) => (e: { target: { value: string } }) => onChange({ ...value, [key]: e.target.value })
  const number = 'min-w-0 flex-1 text-[.85rem]'
  return (
    <form
      className="add-choice flex w-full flex-col gap-1.5"
      onSubmit={(e: FormEvent) => {
        e.preventDefault()
        onSubmit()
      }}
    >
      <input type="text" required maxLength={60} className="text-[.85rem]" placeholder="Group name" aria-label="Group name" value={value.name} onChange={set('name')} />
      <div className="flex items-center gap-1.5">
        <input type="number" required min={1} max={100000} className={number} placeholder="From" aria-label="Fewest flowers" value={value.min} onChange={set('min')} />
        <input type="number" min={value.min || 1} max={100000} className={number} placeholder="To" aria-label="Most flowers, leave empty for and up" value={value.max} onChange={set('max')} />
        <button type="submit" className="btn text-[.85rem]" disabled={!value.name.trim() || !value.min}>{submitLabel}</button>
      </div>
      {onCancel && <button type="button" className="cursor-pointer self-start text-[.8rem] text-stone hover:underline" onClick={onCancel}>Cancel</button>}
    </form>
  )
}

export default function StemCounts({ groups }: { groups: FlowerCountGroup[] }) {
  const { ask, confirmDialog, error, run } = useOptionActions('stem-counts', 'flower count')
  const [added, setAdded] = useState<Draft>(blank)
  const [edited, setEdited] = useState<(Draft & { id: number }) | null>(null)

  const body = (d: Draft) => ({ name: d.name.trim(), min: Number(d.min), max: d.max === '' ? null : Number(d.max) })
  const describe = (d: Draft) => `"${d.name.trim()}" (${range(body(d))} flowers)`

  async function add() {
    const ok = await ask({ title: 'Add this flower count?', message: `${describe(added)} will be added to the catalog filters.`, confirmLabel: 'Add' })
    if (ok && (await run(() => api.post('/admin/stem-counts', body(added))))) setAdded(blank)
  }
  async function save() {
    if (!edited) return
    const ok = await ask({ title: 'Save this flower count?', message: `It will become ${describe(edited)}.`, confirmLabel: 'Save' })
    if (ok && (await run(() => api.put(`/admin/stem-counts/${edited.id}`, body(edited))))) setEdited(null)
  }
  async function remove(g: FlowerCountGroup) {
    const ok = await ask({ title: 'Archive this flower count?', message: `"${g.name}" will be moved to the Archive. Arrangements are not changed.`, confirmLabel: 'Archive', danger: true })
    if (ok) run(() => api.del(`/admin/stem-counts/${g.id}`))
  }

  return (
    <>
      <ul className="m-0 flex max-h-[28rem] list-none flex-col gap-1 overflow-y-auto p-0">
        {groups.length === 0 && <li className="text-stone">None yet.</li>}
        {groups.map((g) => (
          <li key={g.id} className="flex min-h-9 items-center gap-1 rounded-lg bg-white/80 py-1 pr-1 pl-2.5 text-[.9rem]">
            {edited?.id === g.id ? (
              <GroupForm value={edited} onChange={(d) => setEdited({ ...d, id: g.id })} onSubmit={save} submitLabel="Save" onCancel={() => setEdited(null)} />
            ) : (
              <>
                <span className="mr-auto min-w-0 break-words">
                  {g.name} <strong className="whitespace-nowrap text-leaf-dark">{range(g)}</strong>
                </span>
                <button type="button" className={iconBtn} aria-label={`Edit ${g.name}`} title="Edit" onClick={() => setEdited({ id: g.id, name: g.name, min: String(g.min), max: g.max == null ? '' : String(g.max) })}>✎</button>
                <button type="button" className={removeBtn} aria-label={`Archive ${g.name}`} title="Archive" onClick={() => remove(g)}>×</button>
              </>
            )}
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="mt-2 mb-0 text-[.85rem] text-[#b42318]">{error}</p>}
      <div className="mt-auto pt-3">
        <GroupForm value={added} onChange={setAdded} onSubmit={add} submitLabel="Add" />
        <p className="mt-1.5 mb-0 text-[.8rem] text-stone">Leave “To” empty to mean “and up”.</p>
      </div>
      {confirmDialog}
    </>
  )
}
