import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import FloatingPetals from '../../components/FloatingPetals.tsx'
import Leaf from '../../components/Leaf.tsx'
import { api, errorMessage } from '../../lib/api.ts'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.post('/auth/login', { email, password })
      navigate('/admin')
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    // Same look as the home page hero: blush background, drifting petals and leaves, serif headings.
    <div className="relative isolate grid min-h-svh place-items-center overflow-hidden bg-blush px-4 py-10">
      <FloatingPetals />
      <Leaf className="-left-4 -top-1 size-20 rotate-[20deg] text-magenta/15" />
      <Leaf className="-right-4 -top-1 size-20 -rotate-[200deg] text-magenta/15" />
      <Leaf className="-bottom-3 -left-3 size-24 rotate-[200deg] text-leaf/15" />
      <Leaf className="-right-4 -bottom-2 size-24 -rotate-[20deg] text-leaf/15" />

      <form
        onSubmit={submit}
        className="relative grid w-[min(420px,92vw)] gap-4 rounded-t-[999px] rounded-b-[28px] border border-magenta/35 bg-white px-8 pt-10 pb-8 shadow-[0_28px_50px_-12px_rgba(138,22,72,.35),0_10px_20px_rgba(35,32,31,.12)] outline outline-1 outline-offset-4 outline-magenta/15 max-[420px]:px-5"
      >
        <Link to="/" className="mx-auto" aria-label="Back to the public site">
          <img src="/logo.png" alt="Sheila May's Blossoms Flower & Gift Shop" className="block h-[72px] w-auto" width="800" height="491" />
        </Link>
        <div className="text-center">
          <p className="mx-auto mb-2 text-[.8rem] font-bold tracking-[.14em] text-leaf uppercase">Staff area</p>
          <h1 className="mb-1 font-serif uppercase text-[length:clamp(2rem,6vw,2.6rem)] leading-[1.05] font-normal tracking-[-.01em] text-ink">
            Staff <em className="text-magenta italic">login</em>
          </h1>
          <p className="mx-auto mb-0 text-[.95rem] text-stone">Sign in to manage the catalog.</p>
        </div>
        <label className="field">Email<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-xl px-4 py-3" /></label>
        <label className="field">Password<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-xl px-4 py-3" /></label>
        {error && <p role="alert" className="m-0 rounded-xl border border-[#b42318]/30 bg-[#fdecea] px-4 py-3 text-[.9rem] text-[#b42318]">{error}</p>}
        <button type="submit" className="btn btn-leaf mt-1 w-full rounded-full py-[.8em] disabled:cursor-not-allowed disabled:opacity-60" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <p className="mx-auto mb-0 text-[.9rem]"><Link to="/" className="text-magenta underline-offset-4 hover:underline">← Back to the public site</Link></p>
      </form>
    </div>
  )
}
