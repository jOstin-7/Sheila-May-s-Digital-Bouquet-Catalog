import ScrollHints from '../../components/ScrollHints.tsx'
import { useState } from 'react'
import { useConfirm } from '../../components/ConfirmModal.tsx'
import PanelTag from '../../components/PanelTag.tsx'
import { api, errorMessage, useApi } from '../../lib/api.ts'
import { useSite } from '../../lib/site-context.ts'
import { useStaff } from '../../lib/staff-context.ts'

const pillBtn = 'cursor-pointer rounded-full border border-leaf-dark bg-leaf-dark px-3.5 py-1 text-[.85rem] font-bold text-white hover:bg-leaf'
const pillDanger = 'cursor-pointer rounded-full border border-[#b42318] bg-[#b42318] px-3.5 py-1 text-[.85rem] font-bold text-white hover:bg-[#8f1c13]'

type Item = { type: string; label: string; id: number; name: string; image: string | null; archivedAt: string }

export default function Archive() {
  const isAdmin = useStaff()?.role === 'admin'
  const { reload: reloadSite } = useSite()
  const [ask, confirmDialog] = useConfirm()
  const [query, setQuery] = useState('')
  const [actionError, setActionError] = useState('')
  const { data, error, reload } = useApi<Item[]>('/admin/archive')

  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = data?.filter((x) => words.every((w) => `${x.name} ${x.label}`.toLowerCase().includes(w)))

  async function act(x: Item, forGood: boolean) {
    const ok = await ask({
      title: forGood ? 'Delete for good?' : 'Restore this item?',
      message: forGood
        ? `${x.label} "${x.name}" will be permanently deleted. This cannot be undone.`
        : `${x.label} "${x.name}" will be put back.`,
      confirmLabel: forGood ? 'Delete for good' : 'Restore',
      danger: forGood,
    })
    if (!ok) return
    setActionError('')
    try {
      const path = `/admin/archive/${x.type}/${x.id}`
      await (forGood ? api.del(path) : api.post(`${path}/restore`))
      reload()
      reloadSite() // restored filter choices show up again at once
    } catch (err) {
      setActionError(errorMessage(err))
    }
  }

  return (
    <>
      <h1 className="my-4">Archive</h1>
      {!isAdmin && <p className="text-stone">Only an admin can restore or delete archived items.</p>}
      <section aria-label="Archived items" className="panel green-panel relative mt-8 pb-16">
        <PanelTag green>Archived items</PanelTag>
        {error && <p role="alert" className="text-[#b42318]">{error}</p>}
        {actionError && <p role="alert" className="text-[#b42318]">{actionError}</p>}
        <input type="search" className="mb-3 max-w-[340px]" placeholder="Search the archive" aria-label="Search the archive by name or type" value={query} onChange={(e) => setQuery(e.target.value)} />
        <ScrollHints>
          <div className="overflow-x-auto">
            <table className="tbl tbl-green">
              <thead>
                <tr>
                  <th><span className="sr-only">Photo</span></th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Archived</th>
                  {isAdmin && <th><span className="sr-only">Actions</span></th>}
                </tr>
              </thead>
              <tbody>
                {shown?.map((x) => (
                  <tr key={`${x.type}-${x.id}`}>
                    <td className="w-[1%]">{x.image && <img src={x.image} alt="" loading="lazy" className="size-12 rounded-lg object-cover" />}</td>
                    <td className="font-bold">{x.name}</td>
                    <td>{x.label}</td>
                    <td>{new Date(x.archivedAt).toLocaleDateString('en-PH', { dateStyle: 'medium' })}</td>
                    {isAdmin && (
                      <td className="text-right whitespace-nowrap">
                        <button type="button" className={`${pillBtn} mr-2`} onClick={() => act(x, false)}>Restore</button>
                        <button type="button" className={pillDanger} onClick={() => act(x, true)}>Delete</button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ScrollHints>
        {shown && shown.length === 0 && <p className="mb-0 text-stone">{data?.length ? 'Nothing in the Archive matches your search.' : 'The Archive is empty.'}</p>}
      </section>
      {confirmDialog}
    </>
  )
}
