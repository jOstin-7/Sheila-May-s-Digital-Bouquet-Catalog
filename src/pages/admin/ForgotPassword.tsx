import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import AuthCard from '../../components/AuthCard.tsx'
import PasswordInput from '../../components/PasswordInput.tsx'
import { api, errorMessage } from '../../lib/api.ts'

const input = 'rounded-xl px-4 py-3'
const primary = 'btn btn-leaf mt-1 w-full rounded-full py-[.8em] disabled:cursor-not-allowed disabled:opacity-60'

export default function ForgotPassword() {
  // The emailed link carries its token after the #.
  const token = useLocation().hash.slice(1)
  const [step, setStep] = useState<'email' | 'sent' | 'password' | 'done'>(token ? 'password' : 'email')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [again, setAgain] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (err) {
      setError(errorMessage(err))
    }
    setBusy(false)
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    if (step === 'email') run(async () => { await api.post('/auth/forgot', { email }); setStep('sent') })
    else if (password !== again) setError('The two passwords do not match.')
    else run(async () => { await api.post('/auth/reset', { token, password }); setStep('done') })
  }

  return (
    <AuthCard onSubmit={submit}>
      <div className="text-center">
        <h1 className="mb-1 font-serif uppercase text-[length:clamp(1.7rem,5vw,2.2rem)] leading-[1.1] font-normal text-ink">
          Forgot <em className="text-magenta italic">password</em>
        </h1>
        <p className="mx-auto mb-0 text-[.95rem] text-stone">
          {step === 'email' && 'Enter your staff email and we will send you a reset link.'}
          {step === 'sent' && `If ${email} has a staff account, a reset link is on its way. It expires in 10 minutes. Check spam too.`}
          {step === 'password' && 'Choose your new password.'}
          {step === 'done' && 'Your password has been changed. You can log in with it now.'}
        </p>
      </div>

      {step === 'email' && (
        <label className="field">Email<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} /></label>
      )}
      {step === 'password' && (
        <>
          <label className="field">New password (10 characters or more)<PasswordInput autoComplete="new-password" required minLength={10} maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} className={input} /></label>
          <label className="field">Type the new password again<PasswordInput autoComplete="new-password" required value={again} onChange={(e) => setAgain(e.target.value)} className={input} /></label>
        </>
      )}

      {error && <p role="alert" className="m-0 rounded-xl border border-[#b42318]/30 bg-[#fdecea] px-4 py-3 text-[.9rem] text-[#b42318]">{error}</p>}

      {(step === 'email' || step === 'password') && (
        <button type="submit" className={primary} disabled={busy}>
          {busy ? 'Please wait…' : step === 'email' ? 'Send reset link' : 'Change password'}
        </button>
      )}
      {(step === 'sent' || (step === 'password' && error)) && (
        <p className="m-0 text-center text-[.85rem]">
          <button type="button" className="cursor-pointer text-magenta underline" onClick={() => { setStep('email'); setError('') }}>Ask for a new link</button>
        </p>
      )}
      <p className="mx-auto mb-0 text-[.9rem]"><Link to="/admin/login" className="text-magenta underline-offset-4 hover:underline">← Back to login</Link></p>
    </AuthCard>
  )
}
