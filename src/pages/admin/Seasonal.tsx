import ScrollHints from '../../components/ScrollHints.tsx'
import { useState, type FormEvent } from 'react'
import { useConfirm } from '../../components/ConfirmModal.tsx'
import PanelTag from '../../components/PanelTag.tsx'
import { api, errorMessage, useApi, type SeasonalRow } from '../../lib/api.ts'
import { themes, type ThemeKey } from '../../lib/seasonal-themes.ts'
import { useSite } from '../../lib/site-context.ts'

type Draft = { id: number | null; name: string; message: string; theme: ThemeKey; occasionId: string; startsOn: string; endsOn: string }
const blank: Draft = { id: null, name: '', message: '', theme: 'classic', occasionId: '', startsOn: '', endsOn: '' }

const pillBtn = 'cursor-pointer rounded-full border border-magenta/35 px-3.5 py-1 text-[.85rem] font-bold text-magenta hover:bg-blush'
const pillWarn = 'cursor-pointer rounded-full border border-[#b7791f]/40 px-3.5 py-1 text-[.85rem] font-bold text-[#8a5300] hover:bg-[#fff7e6]'

const day = (text: string) => new Date(`${text}T00:00:00`).toLocaleDateString('en-PH', { dateStyle: 'medium' })

/** The admin's page for the themed section on the home page. */
export default function Seasonal() {
  const { options } = useSite()
  const { data, error, reload } = useApi<SeasonalRow[]>('/admin/seasonal')
  const [ask, confirmDialog] = useConfirm()
  const [draft, setDraft] = useState<Draft>(blank)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }))

  async function save(e: FormEvent) {
    e.preventDefault()
    setActionError('')
    setNotice('')
    const ok = await ask({
      title: draft.id === null ? 'Add this seasonal section?' : 'Save changes?',
      message: `"${draft.name.trim()}" will show on the home page from ${day(draft.startsOn)} to ${day(draft.endsOn)}.`,
      confirmLabel: 'Save',
    })
    if (!ok) return
    setBusy(true)
    try {
      const { id, occasionId, ...rest } = draft
      const body = { ...rest, occasionId: Number(occasionId) }
      if (id === null) await api.post('/admin/seasonal', body)
      else await api.put(`/admin/seasonal/${id}`, body)
      setDraft(blank)
      setNotice('Saved.')
      reload()
    } catch (err) {
      setActionError(errorMessage(err))
    }
    setBusy(false)
  }

  async function archive(row: SeasonalRow) {
    const ok = await ask({ title: 'Archive this section?', message: `"${row.name}" will be taken off the home page. It can be restored from the Archive.`, confirmLabel: 'Archive' })
    if (!ok) return
    setActionError('')
    setNotice('')
    try {
      await api.del(`/admin/seasonal/${row.id}`)
      if (draft.id === row.id) setDraft(blank)
      reload()
    } catch (err) {
      setActionError(errorMessage(err))
    }
  }

  return (
    <>
      <h1 className="my-4">Seasonal section</h1>
      <p className="max-w-[640px] text-stone">
        A themed band above “Today’s picks” on the home page. It shows from the start date to the end date (Philippine time), then hides by itself.
        It lists the newest arrangements tagged with the occasion you choose. If two overlap, the one that started later shows.
      </p>
      {notice && <p role="status" className="font-bold text-leaf">{notice}</p>}
      {actionError && <p role="alert" className="text-[#b42318]">{actionError}</p>}

      <form onSubmit={save} className="panel compact-fields relative mt-8 grid gap-[18px] md:grid-cols-2 [&_.field]:font-normal">
        <PanelTag>{draft.id === null ? 'Add section' : 'Edit section'}</PanelTag>
        <label className="field">
          <span className="font-bold">Title</span>
          <input type="text" required maxLength={80} placeholder="Say it with flowers this Valentine’s" value={draft.name} onChange={(e) => set('name', e.target.value)} />
        </label>
        <label className="field">
          <span className="font-bold">Occasion</span>
          <select required value={draft.occasionId} onChange={(e) => set('occasionId', e.target.value)}>
            <option value="">Choose an occasion</option>
            {options.occasions.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
          <span className="text-[.85rem] text-stone">Missing one, such as Undas? Add it under Filter options.</span>
        </label>
        <label className="field md:col-span-2">
          <span className="font-bold">Short message (optional)</span>
          <input type="text" maxLength={200} value={draft.message} onChange={(e) => set('message', e.target.value)} />
        </label>
        <label className="field">
          <span className="font-bold">Theme</span>
          <select value={draft.theme} onChange={(e) => set('theme', e.target.value as ThemeKey)}>
            {Object.entries(themes).map(([key, t]) => <option key={key} value={key}>{t.label}</option>)}
          </select>
          <span aria-hidden="true" className={`block rounded-lg px-3 py-2 text-center font-serif ${themes[draft.theme].band} ${themes[draft.theme].title}`}>{draft.name || 'Theme preview'}</span>
        </label>
        <div className="grid grid-cols-2 content-start gap-3">
          <label className="field">
            <span className="font-bold">Start date</span>
            <input type="date" required value={draft.startsOn} onChange={(e) => set('startsOn', e.target.value)} />
          </label>
          <label className="field">
            <span className="font-bold">End date</span>
            <input type="date" required min={draft.startsOn} value={draft.endsOn} onChange={(e) => set('endsOn', e.target.value)} />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-3 md:col-span-2">
          <button type="submit" className="btn btn-leaf" disabled={busy}>{busy ? 'Saving…' : 'Save section'}</button>
          {draft.id !== null && <button type="button" className="btn btn-ghost" onClick={() => setDraft(blank)}>Cancel</button>}
        </div>
      </form>

      <section aria-label="Saved sections" className="panel relative mt-8">
        <PanelTag>Saved sections</PanelTag>
        {error && <p role="alert" className="text-[#b42318]">{error}</p>}
        <ScrollHints>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead><tr><th>Title</th><th>Occasion</th><th>Dates</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {data?.map((r) => (
                  <tr key={r.id}>
                    <td className="font-bold">{r.name}</td>
                    <td>{r.occasion}</td>
                    <td>{day(r.startsOn)} to {day(r.endsOn)}</td>
                    <td>{r.status}</td>
                    <td className="text-right whitespace-nowrap">
                      <button type="button" className={`${pillBtn} mr-2`} onClick={() => { setDraft({ id: r.id, name: r.name, message: r.message, theme: r.theme, occasionId: String(r.occasionId), startsOn: r.startsOn, endsOn: r.endsOn }); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Edit</button>
                      <button type="button" className={pillWarn} onClick={() => archive(r)}>Archive</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ScrollHints>
        {data && data.length === 0 && <p className="mb-0 text-stone">No seasonal sections yet.</p>}
      </section>
      {confirmDialog}
    </>
  )
}
