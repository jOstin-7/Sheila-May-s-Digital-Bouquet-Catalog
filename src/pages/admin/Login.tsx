import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthCard from '../../components/AuthCard.tsx'
import PasswordInput from '../../components/PasswordInput.tsx'
import { api, errorMessage } from '../../lib/api.ts'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Someone who is still signed in goes straight to the staff area.
  useEffect(() => {
    let left = false
    api.get('/auth/me').then(() => { if (!left) navigate('/admin', { replace: true }) }, () => {})
    return () => { left = true }
  }, [navigate])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.post('/auth/login', { email, password, remember })
      navigate('/admin')
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <AuthCard onSubmit={submit}>
        <div className="text-center">
          <p className="mx-auto mb-2 text-[.8rem] font-bold tracking-[.14em] text-leaf-dark uppercase">Staff area</p>
          <h1 className="mb-1 font-serif uppercase text-[length:clamp(2rem,6vw,2.6rem)] leading-[1.05] font-normal tracking-[-.01em] text-ink">
            Staff <em className="text-magenta italic">login</em>
          </h1>
          <p className="mx-auto mb-0 text-[.95rem] text-stone">Sign in to manage the catalog.</p>
        </div>
        <label className="field">Email<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-xl px-4 py-3" /></label>
        <label className="field">Password<PasswordInput autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-xl px-4 py-3" /></label>
        <label className="flex cursor-pointer items-center gap-2 text-[.95rem]">
          <input type="checkbox" className="size-4 accent-leaf" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          Remember me for 30 days
        </label>
        <p className="m-0 text-right text-[.9rem]"><Link to="/admin/forgot" className="text-magenta underline-offset-4 hover:underline">Forgot password?</Link></p>
        {error && <p role="alert" className="m-0 rounded-xl border border-[#b42318]/30 bg-[#fdecea] px-4 py-3 text-[.9rem] text-[#b42318]">{error}</p>}
        <button type="submit" className="btn btn-leaf mt-1 w-full rounded-full py-[.8em] disabled:cursor-not-allowed disabled:opacity-60" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <p className="mx-auto mb-0 text-[.9rem]"><Link to="/" className="text-magenta underline-offset-4 hover:underline">← Back to the public site</Link></p>
    </AuthCard>
  )
}
