import ScrollHints from '../../components/ScrollHints.tsx'
import { useState, type FormEvent } from 'react'
import { useConfirm } from '../../components/ConfirmModal.tsx'
import PanelTag from '../../components/PanelTag.tsx'
import PasswordInput from '../../components/PasswordInput.tsx'
import { api, errorMessage, useApi, type Account } from '../../lib/api.ts'

type Role = Account['role']
type Draft = { id: number | null; email: string; role: Role; password: string; confirm: string; isYou: boolean }

const blank: Draft = { id: null, email: '', role: 'staff', password: '', confirm: '', isYou: false }

const pillBtn = 'cursor-pointer rounded-full border border-magenta/35 px-3.5 py-1 text-[.85rem] font-bold text-magenta hover:bg-blush'
const pillDanger = 'cursor-pointer rounded-full border border-[#b42318]/30 px-3.5 py-1 text-[.85rem] font-bold text-[#b42318] hover:bg-[#fdecea]'

function RoleBadge({ role }: { role: Role }) {
  const style = role === 'admin' ? 'border-leaf/30 bg-leaf-tint text-leaf' : 'border-magenta/30 bg-blush text-magenta'
  return <span className={`inline-block rounded-full border px-3 py-0.5 text-[.8rem] font-bold capitalize ${style}`}>{role}</span>
}

/** The admin's page for creating, editing and deleting staff accounts. */
export default function Accounts() {
  const { data, error, reload } = useApi<Account[]>('/admin/accounts')
  const [ask, confirmDialog] = useConfirm()
  const [draft, setDraft] = useState<Draft | null>(null)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [listError, setListError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => (d ? { ...d, [key]: value } : d))

  function open(next: Draft) {
    setDraft(next)
    setFormError('')
    setNotice('')
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!draft) return
    setFormError('')
    if (draft.id === null && !draft.password) return setFormError('Set a password for the new account.')
    if (draft.password !== draft.confirm) return setFormError('The two passwords do not match.')
    const ok = await ask(
      draft.id === null
        ? { title: 'Create this account?', message: `${draft.email.trim()} will be able to log in as ${draft.role}.`, confirmLabel: 'Create account' }
        : { title: 'Save changes to this account?', message: `The details of ${draft.email.trim()} will be updated.${draft.password ? ' Their password will be changed.' : ''}`, confirmLabel: 'Save changes' },
    )
    if (!ok) return
    setBusy(true)
    try {
      const body = { email: draft.email, role: draft.role, password: draft.password }
      if (draft.id === null) await api.post('/admin/accounts', body)
      else await api.put(`/admin/accounts/${draft.id}`, body)
      setNotice(draft.id === null ? 'Account created.' : 'Account saved.')
      setDraft(null)
      reload()
    } catch (err) {
      setFormError(errorMessage(err))
    }
    setBusy(false)
  }

  async function remove(a: Account) {
    const ok = await ask({
      title: 'Archive this account?',
      message: `${a.email} will be moved to the Archive and will no longer be able to log in.`,
      confirmLabel: 'Archive account',
      danger: true,
    })
    if (!ok) return
    setListError('')
    setNotice('')
    try {
      await api.del(`/admin/accounts/${a.id}`)
      setNotice('Account archived.')
      reload()
    } catch (err) {
      setListError(errorMessage(err))
    }
  }

  return (
    <>
      <div className="my-4 flex flex-wrap items-center gap-3">
        <h1 className="m-0 mr-auto">Accounts</h1>
        <button type="button" className="btn btn-leaf" onClick={() => open(blank)}>Add account</button>
      </div>
      <p className="max-w-[640px] text-stone">
        Only admins can see this page. Admins can also manage accounts. Staff can manage arrangements, filter options and shop info.
      </p>
      {notice && <p role="status" className="font-bold text-leaf">{notice}</p>}

      {draft && (
        <form onSubmit={save} className="panel compact-fields relative mt-8 grid gap-[18px] md:grid-cols-2 [&_.field]:font-normal">
          <PanelTag>{draft.id === null ? 'Add account' : 'Edit account'}</PanelTag>
          <label className="field">
            <span className="font-bold">Email</span>
            <input type="email" required autoFocus maxLength={150} autoComplete="off" value={draft.email} onChange={(e) => set('email', e.target.value)} />
          </label>
          <label className="field">
            <span className="font-bold">Role</span>
            <select value={draft.role} disabled={draft.isYou} onChange={(e) => set('role', e.target.value as Role)}>
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
            {draft.isYou && <span className="text-[.85rem] text-stone">You cannot change your own role.</span>}
          </label>
          <label className="field">
            <span className="font-bold">{draft.id === null ? 'Password' : 'New password'}</span>
            <PasswordInput autoComplete="new-password" maxLength={72} placeholder={draft.id === null ? '' : 'Leave blank to keep the current one'} value={draft.password} onChange={(e) => set('password', e.target.value)} />
            <span className="text-[.85rem] text-stone">At least 10 characters.</span>
          </label>
          <label className="field">
            <span className="font-bold">Confirm password</span>
            <PasswordInput autoComplete="new-password" maxLength={72} value={draft.confirm} onChange={(e) => set('confirm', e.target.value)} />
          </label>
          {formError && <p role="alert" className="m-0 text-[#b42318] md:col-span-2">{formError}</p>}
          <div className="flex flex-wrap items-center gap-3 md:col-span-2">
            <button type="submit" className="btn btn-leaf" disabled={busy}>{busy ? 'Saving…' : draft.id === null ? 'Create account' : 'Save account'}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setDraft(null)}>Cancel</button>
          </div>
        </form>
      )}

      <section aria-label="Staff accounts" className="panel relative mt-8">
        <PanelTag>Staff accounts</PanelTag>
        {error && <p role="alert" className="text-[#b42318]">{error}</p>}
        {listError && <p role="alert" className="text-[#b42318]">{listError}</p>}
        <ScrollHints>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead><tr><th>Email</th><th>Role</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {data?.map((a) => (
                  <tr key={a.id}>
                    <td className="font-bold">
                      {a.email}
                      {a.isYou && <span className="ml-2 rounded-full bg-blush px-2 py-0.5 text-[.75rem] font-bold text-magenta">You</span>}
                    </td>
                    <td><RoleBadge role={a.role} /></td>
                    <td className="text-right whitespace-nowrap">
                      <button type="button" className={`${pillBtn} mr-2`} onClick={() => open({ id: a.id, email: a.email, role: a.role, password: '', confirm: '', isYou: a.isYou })}>Edit</button>
                      {!a.isYou && <button type="button" className={pillDanger} onClick={() => remove(a)}>Archive</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ScrollHints>
      </section>
      {confirmDialog}
    </>
  )
}
