import type { FormEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import FloatingPetals from './FloatingPetals.tsx'
import Leaf from './Leaf.tsx'

/** The card used by the login and forgot-password pages, with the home page's petals and leaves. */
export default function AuthCard({ onSubmit, children }: { onSubmit: (e: FormEvent) => void; children: ReactNode }) {
  return (
    <div className="relative isolate grid min-h-svh place-items-center overflow-hidden bg-blush px-4 py-10">
      <FloatingPetals />
      <Leaf className="-left-4 -top-1 size-20 rotate-[20deg] text-magenta/15" />
      <Leaf className="-right-4 -top-1 size-20 -rotate-[200deg] text-magenta/15" />
      <Leaf className="-bottom-3 -left-3 size-24 rotate-[200deg] text-leaf-dark/15" />
      <Leaf className="-right-4 -bottom-2 size-24 -rotate-[20deg] text-leaf-dark/15" />

      <form
        onSubmit={onSubmit}
        className="relative grid w-[min(420px,92vw)] gap-4 rounded-t-[999px] rounded-b-[28px] border border-magenta/35 bg-white px-8 pt-10 pb-8 shadow-[0_28px_50px_-12px_rgba(138,22,72,.35),0_10px_20px_rgba(35,32,31,.12)] outline outline-1 outline-offset-4 outline-magenta/15 max-[420px]:px-5"
      >
        <Link to="/" className="mx-auto" aria-label="Back to the public site">
          <img src="/logo.png" alt="Sheila May's Blossoms Flower & Gift Shop" className="block h-[72px] w-auto" width="800" height="491" />
        </Link>
        {children}
      </form>
    </div>
  )
}
