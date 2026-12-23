import { useState, type FormEvent, type ReactNode } from 'react'
import FlowerIcon from '../../components/FlowerIcon.tsx'
import FlowerTypes from '../../components/FlowerTypes.tsx'
import RenameForm from '../../components/RenameForm.tsx'
import { iconBtn, removeBtn, useOptionActions } from '../../components/OptionActions.tsx'
import { api, type Option } from '../../lib/api.ts'
import { useSite } from '../../lib/site-context.ts'

/** A green box with a dark label, like the choice boxes on the arrangement form. */
function Box({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="choice-group flex min-w-0 flex-col rounded-xl border border-leaf/20 bg-leaf-tint px-3 py-2">
      <legend className="tag-green flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[.85rem]">
        <FlowerIcon color="#ffffff" className="size-3.5 shrink-0" />
        {title}
      </legend>
      {children}
    </fieldset>
  )
}

const row = 'flex min-h-9 items-center gap-1 rounded-lg bg-white/80 py-1 pr-1 pl-2.5 text-[.9rem]'

function List({ title, kind, items, singular }: { title: string; kind: string; items: Option[]; singular: string }) {
  const { ask, confirmDialog, editing, setEditing, error, run, rename, remove } = useOptionActions(kind, singular)
  const [newName, setNewName] = useState('')

  async function add(e: FormEvent) {
    e.preventDefault()
    const ok = await ask({ title: `Add this ${singular}?`, message: `"${newName.trim()}" will be added to the ${title.toLowerCase()} list.`, confirmLabel: 'Add' })
    if (ok && (await run(() => api.post(`/admin/options/${kind}`, { name: newName })))) setNewName('')
  }

  return (
    <Box title={title}>
      <ul className="m-0 flex max-h-[28rem] list-none flex-col gap-1 overflow-y-auto p-0">
        {items.length === 0 && <li className="text-stone">None yet.</li>}
        {items.map((o) => (
          <li key={o.id} className={row}>
            {editing?.id === o.id ? (
              <RenameForm label={`New name for ${o.name}`} value={editing.name} onChange={(v) => setEditing({ id: o.id, name: v })} onSave={() => rename(o.name)} onCancel={() => setEditing(null)} />
            ) : (
              <>
                <span className="mr-auto min-w-0 break-words">{o.name}</span>
                <button type="button" className={iconBtn} aria-label={`Rename ${o.name}`} title="Rename" onClick={() => setEditing({ id: o.id, name: o.name })}>✎</button>
                <button type="button" className={removeBtn} aria-label={`Remove ${o.name}`} title="Remove" onClick={() => remove(o)}>×</button>
              </>
            )}
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="mt-2 mb-0 text-[.85rem] text-[#b42318]">{error}</p>}
      <form onSubmit={add} className="add-choice mt-auto flex items-center gap-2 pt-3">
        <input type="text" required maxLength={60} className="min-w-0 flex-1 text-[.85rem]" placeholder={`New ${singular}`} aria-label={`New ${singular}`} value={newName} onChange={(e) => setNewName(e.target.value)} />
        <button type="submit" className="btn text-[.85rem]" disabled={!newName.trim()}>Add</button>
      </form>
      {confirmDialog}
    </Box>
  )
}

export default function Options() {
  const { options } = useSite()
  return (
    <>
      <h1>Filter options</h1>
      <p>These lists appear in the catalog filters and the Occasions menu.</p>
      <div className="panel">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <List title="Categories" kind="categories" singular="category" items={options.categories} />
          <List title="Occasions" kind="occasions" singular="occasion" items={options.occasions} />
          <List title="Colors" kind="colors" singular="color" items={options.colors} />
          <Box title="Flower counts">
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {options.flowerCounts.map((g) => (
                <li key={g.id} className={`${row} justify-between pr-2.5`}>
                  <span>{g.name}</span>
                  <span className="shrink-0 font-bold text-leaf">{g.max == null ? `${g.min}+` : `${g.min}–${g.max}`}</span>
                </li>
              ))}
            </ul>
            <p className="mt-auto mb-0 pt-3 text-[.8rem] text-stone">These groups are fixed.</p>
          </Box>
        </div>
        <FlowerTypes flowers={options.flowerTypes} />
      </div>
    </>
  )
}
