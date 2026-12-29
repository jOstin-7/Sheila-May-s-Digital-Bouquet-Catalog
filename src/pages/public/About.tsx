import { Link } from 'react-router-dom'
import FlowerIcon from '../../components/FlowerIcon.tsx'
import Leaf from '../../components/Leaf.tsx'
import { useSite } from '../../lib/site-context.ts'

// Same type styles as the home page: serif headings over sans-serif text.
const heading = 'mb-4 font-serif text-[length:clamp(1.9rem,3.6vw,2.8rem)] leading-[1.1] font-normal tracking-[-.01em] text-ink'
const body = 'max-w-none text-justify hyphens-auto text-stone'

const work = [
  { title: 'Ready-made bouquets', text: 'Bouquets and arrangements that are already designed, so you can look through them and pick the one you like.' },
  { title: 'Made-to-order designs', text: 'Arrangements made for your request. Tell the shop the occasion, the flowers and colors you have in mind, and your budget.' },
  { title: 'Event arrangements', text: 'Flowers for larger occasions, including weddings, funerals, inaugurations and ribbon cuttings.' },
]

// The two ways to customize a made-to-order design.
const custom = [
  { title: 'Set your budget', text: "Tell us your working price range and let us do our magic. We'll create a beautiful arrangement that makes the most of your budget." },
  { title: 'Specify your flower count', text: "Have a specific number of flowers in mind? Let us know how many stems you'd like, and we'll provide a quotation based on your selection." },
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
              {shop.description || "Established in 1996, SheilaMay’s Blossoms Flower & Gift Shop traces its roots to what was once popularly known among the residents of Los Baños as Fresh Blossoms. As the business grew, it took on a new name, SheilaMay’s Blossoms Flower & Gift Shop, inspired by the names of two siblings, giving the shop a more personal identity and a story of its own."}
            </p>
            <p className={`${body} m-0`}>
              This catalog puts the shop's designs in one place, so you can browse them by occasion, price, flower type and color before you call or send a message.
            </p>
          </div>
          {/* PLACEHOLDER: replace with a real photo of the shop. Keep the 4:3 box; the flowers and leaves sit on its edges. */}
          <div className="relative mx-auto w-full max-w-[560px] p-5">
            <div className="ph aspect-[4/3] rounded-3xl border-4 border-white px-6 text-center shadow-[0_10px_30px_rgb(67_101_89/0.15)]">Photo of the shop on Lopez Avenue</div>
            <Leaf className="-left-1 top-6 size-20 -rotate-[25deg] text-leaf/80" />
            <Leaf className="-right-1 bottom-8 size-20 rotate-[155deg] text-leaf/80" />
            <Leaf className="left-16 -bottom-1 size-14 rotate-[100deg] text-leaf/60" />
            <Leaf className="right-14 -top-1 size-14 -rotate-[80deg] text-leaf/60" />
            <FlowerIcon color="#ef8fb6" className="pointer-events-none absolute -left-3 -top-3 size-16 rotate-12" />
            <FlowerIcon color="#f6c9dc" className="pointer-events-none absolute -right-3 -top-2 size-11 -rotate-12" />
            <FlowerIcon color="#ef8fb6" className="pointer-events-none absolute -right-4 -bottom-4 size-16 -rotate-6" />
            <FlowerIcon color="#fff" className="pointer-events-none absolute -bottom-2 -left-2 size-12 rotate-45" />
            <FlowerIcon color="#f6c9dc" className="pointer-events-none absolute -right-2 top-1/2 size-9" />
            <FlowerIcon color="#fff" className="pointer-events-none absolute -left-2 top-1/2 size-8 rotate-12" />
          </div>
        </div>
      </section>
      <section className="py-14" aria-labelledby="story-title">
        <div className="wrap mx-auto max-w-[820px] text-center">
          <h2 id="story-title" className={heading}>Our story</h2>
          <p className={`${body} [text-align-last:center]`}>
            Through the years, while its name has evolved, its passion for flowers and commitment to excellent service have remained constant. Today, SheilaMay’s Blossoms continues to create meaningful floral arrangements and thoughtful gifts, making every celebration more beautiful, special, and memorable.
          </p>
          <p className="m-0 font-serif text-[1.25rem] text-magenta italic">
            From Fresh Blossoms to SheilaMay’s Blossoms, our story continues with every bloom and every cherished moment we help celebrate.
          </p>
        </div>
      </section>
      <section className="bg-leaf-tint py-14" aria-labelledby="work-title">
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
      <section className="py-14" aria-labelledby="custom-title">
        <div className="wrap">
          <h2 id="custom-title" className={heading}>Made to order, your way</h2>
          <p className={`${body} mb-6`}>
            Make your own floral vision come to life! Custom made-to-order designs are possible. Same-day orders depend on flower availability. To make sure your preferred flowers are available, please allow 5 to 7 days. Choose your preferred option:
          </p>
          <ol className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {custom.map((c, i) => (
              <li key={c.title} className="rounded-t-3xl rounded-b-xl border border-magenta/30 bg-white p-6">
                <span className="mb-3 grid size-10 place-items-center rounded-full bg-blush font-serif text-[1.2rem] text-magenta" aria-hidden="true">{i + 1}</span>
                <h3 className="font-serif text-[1.3rem] font-normal text-magenta">{c.title}</h3>
                <p className={`${body} m-0`}>{c.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 mb-0 font-serif text-[1.15rem] text-magenta italic">Your flowers, your way. Let us create something beautiful for you! 🌸</p>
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
