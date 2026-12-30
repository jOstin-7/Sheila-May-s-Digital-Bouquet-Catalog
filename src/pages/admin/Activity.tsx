import ScrollHints from '../../components/ScrollHints.tsx'
import { useState } from 'react'
import PanelTag from '../../components/PanelTag.tsx'
import { useApi } from '../../lib/api.ts'

type Line = { id: number; at: string; email: string; action: string; details: string }
type Result = { total: number; page: number; pageSize: number; rows: Line[] }

const pillBtn = 'cursor-pointer rounded-full border border-leaf-dark bg-leaf-dark px-3.5 py-1 text-[.85rem] font-bold text-white hover:bg-leaf disabled:cursor-not-allowed disabled:opacity-40'

/** Colors the action so risky lines stand out. */
function ActionTag({ action }: { action: string }) {
  const style = /^(Failed login|Deleted)/.test(action)
    ? 'border-[#b42318]/30 bg-[#fdecea] text-[#b42318]'
    : /^(Archived|Restored)/.test(action)
      ? 'border-[#b7791f]/30 bg-[#fdf3dc] text-[#8a5a12]'
      : /^Logged/.test(action)
        ? 'border-leaf/30 bg-leaf-tint text-leaf'
        : 'border-magenta/30 bg-blush text-magenta'
  return <span className={`inline-block rounded-full border px-3 py-0.5 text-[.8rem] font-bold whitespace-nowrap ${style}`}>{action}</span>
}

/** Who did what, and when. Admins can read it; nothing on this page changes it. */
export default function Activity() {
  const [typed, setTyped] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const { data, error } = useApi<Result>(`/admin/activity?page=${page}&search=${encodeURIComponent(search)}`)
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1

  return (
    <>
      <h1 className="my-4">Activity log</h1>
      <p className="max-w-[640px] text-stone">
        A record of logins and changes made by staff. It is view only: lines cannot be edited or deleted by hand. Lines older than 1 month are removed automatically.
      </p>
      <section aria-label="Activity log" className="panel green-panel relative mt-8 pb-16">
        <PanelTag green>Recent activity</PanelTag>
        {error && <p role="alert" className="text-[#b42318]">{error}</p>}
        <form
          className="mb-3 flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            setPage(1)
            setSearch(typed.trim())
          }}
        >
          <input type="search" className="max-w-[340px]" placeholder="Search by person, action or item" aria-label="Search the activity log" value={typed} onChange={(e) => setTyped(e.target.value)} />
          <button type="submit" className={pillBtn}>Search</button>
          {search && (
            <button type="button" className={pillBtn} onClick={() => { setTyped(''); setSearch(''); setPage(1) }}>Clear</button>
          )}
          {data && <span className="ml-auto text-[.9rem] text-stone" aria-live="polite">{data.total} {data.total === 1 ? 'line' : 'lines'}</span>}
        </form>
        <ScrollHints>
          <div className="overflow-x-auto">
            <table className="tbl tbl-green">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Who</th>
                  <th>Action</th>
                  <th>Item</th>
                </tr>
              </thead>
              <tbody>
                {data?.rows.map((l) => (
                  <tr key={l.id}>
                    <td className="whitespace-nowrap">{new Date(l.at).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                    <td className="font-bold">{l.email}</td>
                    <td><ActionTag action={l.action} /></td>
                    <td>{l.details || <span className="text-stone">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ScrollHints>
        {data && data.rows.length === 0 && <p className="mb-0 text-stone">{search ? 'No lines match your search.' : 'Nothing has been logged yet.'}</p>}
        {data && pages > 1 && (
          <div className="mt-4 flex items-center justify-center gap-3">
            <button type="button" className={pillBtn} disabled={page <= 1} onClick={() => setPage(page - 1)}>Newer</button>
            <span className="text-[.9rem] text-stone">Page {page} of {pages}</span>
            <button type="button" className={pillBtn} disabled={page >= pages} onClick={() => setPage(page + 1)}>Older</button>
          </div>
        )}
      </section>
    </>
  )
}
