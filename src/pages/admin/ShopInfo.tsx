import { useState, type FormEvent } from 'react'
import { useConfirm } from '../../components/ConfirmModal.tsx'
import { api, errorMessage, type Shop } from '../../lib/api.ts'
import { useSite } from '../../lib/site-context.ts'

function ShopForm({ initial }: { initial: Shop }) {
  const { reload } = useSite()
  const [ask, confirmDialog] = useConfirm()
  const [form, setForm] = useState(initial)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const set = (key: keyof Shop, value: string) => setForm((f) => ({ ...f, [key]: value }))

  async function save(e: FormEvent) {
    e.preventDefault()
    const ok = await ask({ title: 'Save changes?', message: 'The shop details will be updated on the website.', confirmLabel: 'Save changes' })
    if (!ok) return
    setBusy(true)
    setMessage(null)
    try {
      await api.put('/admin/shop', form)
      reload()
      setMessage({ ok: true, text: 'Saved.' })
    } catch (err) {
      setMessage({ ok: false, text: errorMessage(err) })
    }
    setBusy(false)
  }

  return (
    <form onSubmit={save} className="panel grid max-w-[760px] gap-[18px]">
      <label className="field">Shop description<textarea rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} /></label>
      <label className="field">Phone<input type="text" value={form.phone} onChange={(e) => set('phone', e.target.value)} /></label>
      <label className="field">Messenger link<input type="text" value={form.messenger} onChange={(e) => set('messenger', e.target.value)} /></label>
      <label className="field">Address<input type="text" value={form.address} onChange={(e) => set('address', e.target.value)} /></label>
      <label className="field">Store hours<textarea rows={3} value={form.hours} onChange={(e) => set('hours', e.target.value)} /></label>
      <div className="my-4 flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-leaf" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
        {message && <span role="status" className={message.ok ? 'text-leaf' : 'text-[#b42318]'}>{message.text}</span>}
      </div>
      {confirmDialog}
    </form>
  )
}

export default function ShopInfo() {
  const { shop, loaded } = useSite()
  return (
    <>
      <h1>Shop info</h1>
      {loaded ? <ShopForm initial={shop} /> : <p className="text-stone">Loading…</p>}
    </>
  )
}
