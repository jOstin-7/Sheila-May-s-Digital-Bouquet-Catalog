import { Link } from 'react-router-dom'
import Leaf from '../../components/Leaf.tsx'
import { useSite } from '../../lib/site-context.ts'

// Same type styles as the home page: serif headings over sans-serif text.
const heading = 'mb-4 font-serif text-[length:clamp(1.9rem,3.6vw,2.8rem)] leading-[1.1] font-normal tracking-[-.01em] text-ink'
const body = 'max-w-none text-justify hyphens-auto text-stone'

// Taken from the creative brief.
const work = [
  { title: 'Ready-made bouquets', text: 'Bouquets and arrangements that are already designed, so you can look through them and pick the one you like.' },
  { title: 'Made-to-order designs', text: 'Arrangements made for your request. Tell the shop the occasion, the flowers and colors you have in mind, and your budget.' },
  { title: 'Event arrangements', text: 'Flowers for larger occasions, including weddings, funerals, inaugurations and ribbon cuttings.' },
]

export default function About() {
  const { shop, options } = useSite()
  return (
    <>
      <section className="relative overflow-hidden bg-blush py-14">
        <Leaf className="-left-4 -top-1 size-16 rotate-[20deg] text-magenta/15" />
        <Leaf className="-right-4 -top-1 size-16 -rotate-[200deg] text-magenta/15" />
        <div className="wrap relative grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="mb-[18px] text-[.8rem] font-bold tracking-[.14em] text-leaf uppercase">Flower &amp; gift shop · Los Baños</p>
            <h1 className="mb-[.45em] font-serif text-[length:clamp(2.2rem,4.6vw,3.6rem)] leading-[1.05] font-normal tracking-[-.01em] text-ink">
              About Sheila May's <em className="text-magenta italic">Blossoms</em>
            </h1>
            <p className={`${body} text-[1.15rem] whitespace-pre-line`}>
              {shop.description || "Sheila May's Blossoms Flower & Gift Shop is on Lopez Avenue in Batong Malake, Los Baños, Laguna. The shop makes ready-made bouquets, made-to-order designs and arrangements for special events, along with gift items."}
            </p>
            <p className={`${body} m-0`}>
              This catalog puts the shop's designs in one place, so you can browse them by occasion, price, flower type and color before you call or send a message.
            </p>
          </div>
          {/* PLACEHOLDER: replace with a real photo of the shop */}
          <div className="ph aspect-[4/3] rounded-[999px_999px_28px_28px] px-6 text-center">Photo of the shop on Lopez Avenue</div>
        </div>
      </section>
      <section className="py-14" aria-labelledby="work-title">
        <div className="wrap">
          <h2 id="work-title" className={heading}>What we make</h2>
          <ul className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {work.map((w) => (
              <li key={w.title} className="rounded-t-3xl rounded-b-xl border border-magenta/30 bg-white p-6">
                <h3 className="font-serif text-[1.3rem] font-normal text-magenta">{w.title}</h3>
                <p className={`${body} m-0`}>{w.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="bg-leaf-tint py-10 text-center" aria-labelledby="occasions-title">
        <div className="wrap">
          <h2 id="occasions-title" className={heading}>Occasions we arrange for</h2>
          {options.occasions.length > 0 && (
            <ul className="mb-6 flex flex-wrap justify-center gap-2.5">
              {options.occasions.map((o) => (
                <li key={o.id}>
                  <Link to={`/catalog?occasion=${o.id}`} className="block rounded-full border border-leaf/30 bg-white/60 px-4 py-1 text-[.9rem] font-bold text-leaf hover:border-leaf hover:bg-leaf hover:text-white">{o.name}</Link>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/catalog" className="btn btn-leaf rounded-full px-[1.7em] py-[.8em]">Browse the catalog</Link>
            <Link to="/contact" className="btn btn-ghost btn-leaf rounded-full px-[1.7em] py-[.8em]">How to order</Link>
          </div>
        </div>
      </section>
    </>
  )
}
