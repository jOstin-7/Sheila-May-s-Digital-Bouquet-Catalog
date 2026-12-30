import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Leaf from './Leaf.tsx'

export type LegalSection = { id: string; title: string; content: ReactNode }

type Props = {
  title: ReactNode
  /** One or two sentences under the title. */
  intro: string
  updated: string
  /** A short plain-words summary, shown in a green box above the sections. */
  summary: string
  sections: LegalSection[]
  /** The other legal page, linked at the bottom. */
  other: { to: string; label: string }
}

/** Shared layout for the Terms of Use and Privacy Policy pages, styled like the Contact page. */
export default function LegalPage({ title, intro, updated, summary, sections, other }: Props) {
  return (
    <>
      <section className="relative overflow-hidden bg-blush py-12 text-center">
        <Leaf className="-left-4 -top-1 size-16 rotate-[20deg] text-magenta/15" />
        <Leaf className="-right-4 -top-1 size-16 -rotate-[200deg] text-magenta/15" />
        <div className="wrap relative">
          <p className="mx-auto mb-[18px] text-[.8rem] font-bold tracking-[.14em] text-leaf uppercase">Sheila May's Blossoms</p>
          <h1 className="mb-[.45em] font-serif text-[length:clamp(2.2rem,4.6vw,3.6rem)] leading-[1.05] font-normal tracking-[-.01em] text-ink">{title}</h1>
          <p className="mx-auto mb-2 max-w-[62ch] text-stone">{intro}</p>
          <p className="m-0 text-[.85rem] text-stone">Last updated: {updated}</p>
        </div>
      </section>

      <div className="wrap py-12">
      <div className="mx-auto max-w-[880px] [&_p]:max-w-none">
        <p className="mb-8 rounded-2xl border border-leaf/30 bg-leaf-tint px-5 py-4 text-leaf">
          <strong>In short: </strong>{summary}
        </p>

        <nav aria-label="On this page" className="mb-10 rounded-2xl border border-line bg-white px-5 py-4">
          <h2 className="mb-2 font-serif text-[1.2rem] font-normal text-magenta">On this page</h2>
          <ol className="m-0 grid list-decimal gap-1 pl-5 min-[760px]:grid-cols-2 min-[760px]:gap-x-8">
            {sections.map((s) => (
              <li key={s.id}><a href={`#${s.id}`} className="text-stone underline-offset-4 hover:text-magenta hover:underline">{s.title}</a></li>
            ))}
          </ol>
        </nav>

        {sections.map((s, i) => (
          <section key={s.id} id={s.id} className="mb-9 scroll-mt-[calc(6rem+var(--announce-h,0px))]" aria-labelledby={`${s.id}-title`}>
            <h2 id={`${s.id}-title`} className="mb-3 font-serif text-[1.5rem] font-normal text-ink">
              <span className="mr-2 text-magenta">{i + 1}.</span>{s.title}
            </h2>
            <div className="text-stone [&_li]:pl-1 [&_strong]:text-ink [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6 [&_a]:text-magenta [&_a]:underline">
              {s.content}
            </div>
          </section>
        ))}

        <p className="mt-12 mb-0 flex flex-wrap gap-3 border-t border-line pt-6">
          <Link to={other.to} className="btn btn-ghost rounded-full px-[1.7em] py-[.8em]">{other.label}</Link>
          <Link to="/contact" className="btn btn-leaf rounded-full px-[1.7em] py-[.8em]">Contact the shop</Link>
        </p>
      </div>
      </div>
    </>
  )
}
