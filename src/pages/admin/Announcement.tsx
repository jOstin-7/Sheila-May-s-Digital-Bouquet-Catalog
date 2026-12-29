import { useState, type FormEvent } from 'react'
import AnnouncementBar from '../../components/AnnouncementBar.tsx'
import PanelTag from '../../components/PanelTag.tsx'
import { api, errorMessage, useApi, type Announcement as Saved } from '../../lib/api.ts'

/** The admin's page for the scrolling announcement above the navbar. */
export default function Announcement() {
  const { data, error } = useApi<Saved>('/admin/announcement')
  // null until the admin types, so the saved text shows once it has loaded.
  const [draft, setDraft] = useState<string | null>(null)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const message = draft ?? data?.message ?? ''

  async function save(next: string) {
    setActionError('')
    setNotice('')
    setBusy(true)
    try {
      await api.put('/admin/announcement', { message: next })
      setDraft(next.trim())
      setNotice(next.trim() ? 'Saved. It now shows on the public site.' : 'Removed from the public site.')
    } catch (err) {
      setActionError(errorMessage(err))
    }
    setBusy(false)
  }

  return (
    <>
      <h1 className="my-4">Announcement</h1>
      <p className="max-w-[640px] text-stone">A message that slides across the top of every public page. Remove it to hide the bar.</p>
      {notice && <p role="status" className="font-bold text-leaf">{notice}</p>}
      {(actionError || error) && <p role="alert" className="text-[#b42318]">{actionError || error}</p>}

      <form onSubmit={(e: FormEvent) => { e.preventDefault(); save(message) }} className="panel relative mt-8 grid gap-[18px]">
        <PanelTag>Message</PanelTag>
        <label className="field">
          <span>Announcement text</span>
          <input type="text" maxLength={200} disabled={!data} value={message} onChange={(e) => setDraft(e.target.value)} />
          <span className="text-[.85rem] font-normal text-stone">{message.length} of 200 characters</span>
        </label>
        {message.trim() && (
          <div aria-hidden="true" className="overflow-hidden rounded-lg">
            <AnnouncementBar message={message} />
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="btn btn-leaf" disabled={busy || !data}>{busy ? 'Saving…' : 'Save'}</button>
          <button type="button" className="btn btn-ghost" disabled={busy || !data || !message} onClick={() => save('')}>Remove announcement</button>
        </div>
      </form>
    </>
  )
}
