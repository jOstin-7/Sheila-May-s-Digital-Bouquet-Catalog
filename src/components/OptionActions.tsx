import { useState } from 'react'
import { api, errorMessage, type Option } from '../lib/api.ts'
import { useSite } from '../lib/site-context.ts'
import { useConfirm } from './ConfirmModal.tsx'

export const iconBtn = 'grid size-7 shrink-0 cursor-pointer place-items-center rounded-full border border-leaf/30 bg-white text-[.9rem] leading-none text-leaf-dark hover:bg-leaf hover:text-white'
export const removeBtn = 'grid size-7 shrink-0 cursor-pointer place-items-center rounded-full border border-[#b42318]/30 bg-white text-[1rem] leading-none text-[#b42318] hover:bg-[#fdecea]'

/** Rename and remove for one filter list, each confirmed first. */
export function useOptionActions(kind: string, singular: string) {
  const { reload } = useSite()
  const [ask, confirmDialog] = useConfirm()
  const [editing, setEditing] = useState<{ id: number; name: string } | null>(null)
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
  async function rename(old: string) {
    if (!editing?.name.trim()) return
    const ok = await ask({ title: `Rename this ${singular}?`, message: `"${old}" will be renamed to "${editing.name.trim()}".`, confirmLabel: 'Rename' })
    if (ok && (await run(() => api.put(`/admin/options/${kind}/${editing.id}`, { name: editing.name })))) setEditing(null)
  }
  async function remove(o: Option) {
    const note = o.uses ? ` It will be hidden on ${o.uses} ${o.uses === 1 ? 'arrangement' : 'arrangements'}.` : ''
    const ok = await ask({ title: `Archive this ${singular}?`, message: `"${o.name}" will be moved to the Archive.${note}`, confirmLabel: 'Archive', danger: true })
    if (ok) run(() => api.del(`/admin/options/${kind}/${o.id}`))
  }
  return { ask, confirmDialog, editing, setEditing, error, setError, run, rename, remove, reload }
}
